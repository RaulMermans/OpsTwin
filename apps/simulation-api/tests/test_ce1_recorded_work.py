"""ADR-031: evidence-conditioned CSV processing-time estimation (CE-1 preflight)."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.calibration.contracts import CalibrationArtifact, CalibrationRequest, ParameterEstimate
from app.calibration.mapping import suggest_status_mapping
from app.integrations.baselines import (
    BaselineConstructRequest,
    BaselineError,
    compact_reconstruction,
    construct_baseline,
)
from app.integrations.csv_events import parse_csv_event_log
from app.integrations.evidence_token import artifact_claims, sign_claims
from app.main import app

os.environ.setdefault("OPSTWIN_ALLOW_DEV_EVIDENCE_KEY", "1")

FIXTURES = Path(__file__).resolve().parents[3] / "docs" / "product-experience" / "fixtures"
INSTALLATION = "ari:cloud:ecosystem::installation/22222222-2222-4222-8222-222222222222"


def _csv(name: str) -> str:
    return (FIXTURES / name).read_text()


def _assumption(assumption_id: str, value: float, unit: str) -> dict[str, Any]:
    return {
        "assumptionId": assumption_id,
        "affectedParameter": assumption_id,
        "proposedValue": value,
        "unit": unit,
        "rationale": "CE-1 controlled fixture",
        "source": "analyst",
        "approvalStatus": "approved",
        "revision": 1,
        "evidenceAvailable": "none identifiable",
        "operationalConsequence": "Binds the executed exploratory model.",
    }


def _calibration(snapshot: dict, *, use_work: bool, confirm: bool) -> CalibrationRequest:
    suggested = suggest_status_mapping(snapshot)
    rows = [
        _assumption("arrival.mean_interarrival_time", 1440, "minutes"),
        _assumption("triage.processing_time.mean", 8, "minutes"),
        _assumption("resolution.processing_time.mean", 20, "minutes"),
        _assumption("resource.triage-team.capacity", 1, "servers"),
        _assumption("resource.resolution-team.capacity", 1, "servers"),
    ]
    if confirm:
        rows.append(_assumption("worklog.completeness", 1, "boolean"))
    return CalibrationRequest.model_validate(
        {
            "snapshotReference": snapshot["snapshotId"],
            "snapshotFingerprint": snapshot["contentFingerprint"],
            "operationalMapping": {
                "mappingVersion": "status-role.1",
                "reviewed": True,
                "statuses": [
                    {
                        "statusId": s["statusId"],
                        "role": s["role"],
                        "stageId": s["stageId"],
                        "reviewed": True,
                    }  # noqa: E501
                    for s in suggested["statuses"]
                ],
            },
            "assumptionSet": rows,
            "estimationConfiguration": {
                "treatWorklogsAsProcessing": use_work,
                "allowAssumptionBasedModel": True,
            },
        }
    )


def _build(
    name: str, *, use_work: bool = True, confirm: bool = True, mode: str = "csv"
) -> tuple[CalibrationArtifact, BaselineConstructRequest]:
    text = _csv(name)
    snapshot = parse_csv_event_log(text)
    request = BaselineConstructRequest(
        source_mode=mode,  # type: ignore[arg-type]
        csv_text=text if mode == "csv" else None,
        snapshot=snapshot if mode == "jira" else None,
        trusted_extraction=mode == "jira",
        calibration=_calibration(snapshot, use_work=use_work, confirm=confirm),
    )
    artifact, _extra = construct_baseline(request)
    assert artifact is not None and artifact.constructed_model is not None
    return artifact, request


def _estimate(artifact: CalibrationArtifact, parameter_id: str) -> ParameterEstimate:
    return next(item for item in artifact.parameter_estimates if item.parameter_id == parameter_id)


def test_confirmed_recorded_work_estimates_processing_time() -> None:
    fast, _ = _build("ce1-fast-recorded-work.csv")
    slow, _ = _build("ce1-slow-recorded-work.csv")
    for artifact in (fast, slow):
        for stage in ("triage", "resolution"):
            item = _estimate(artifact, f"{stage}.processing_time.mean")
            assert item.origin == "empirical_estimate"
            assert item.estimation_method == "worklog_episode_mean_exponential"
            assert item.sample_size >= 8
    fast_triage = _estimate(fast, "triage.processing_time.mean").value
    slow_triage = _estimate(slow, "triage.processing_time.mean").value
    assert slow_triage == pytest.approx(fast_triage * 6)
    assert fast.model_fingerprint != slow.model_fingerprint
    # Arrivals are controlled: identical timestamps, identical approved arrival assumption.
    assert (
        _estimate(fast, "arrival.mean_interarrival_time").value
        == _estimate(slow, "arrival.mean_interarrival_time").value
    )


def test_recorded_work_is_not_used_without_flag_or_confirmation() -> None:
    off, _ = _build("ce1-slow-recorded-work.csv", use_work=False, confirm=False)
    item = _estimate(off, "triage.processing_time.mean")
    assert item.estimation_method == "approved_assumption" and item.value == 8
    with pytest.raises(BaselineError) as missing:
        _build("ce1-slow-recorded-work.csv", use_work=True, confirm=False)
    assert missing.value.code == "review_required"


def test_jira_cannot_enable_recorded_work_estimation() -> None:
    with pytest.raises(BaselineError) as refused:
        _build("ce1-slow-recorded-work.csv", mode="jira")
    assert refused.value.code == "unsupported_estimation"


def _token(artifact: CalibrationArtifact, request: BaselineConstructRequest) -> str:
    from app.integrations.fit import REGISTERED_APP_ID

    return sign_claims(
        artifact_claims(
            kind="baseline",
            purpose="transform",
            app_id=REGISTERED_APP_ID,
            installation_id=INSTALLATION,
            environment_type="DEVELOPMENT",
            project_key="OPS",
            principal_id="user-1",
            extra={
                "sourceMode": "csv",
                "synthetic": False,
                "modelFingerprint": artifact.model_fingerprint,
                "reconstruction": compact_reconstruction(
                    artifact, BaselineConstructRequest(source_mode="csv", csv_text=request.csv_text)
                ),
            },
        )
    )


def _run(client: TestClient, name: str) -> tuple[dict, dict]:
    artifact, request = _build(name)
    alternatives = [
        {
            "alternativeId": "human-expansion",
            "intervention": {
                "kind": "capacity",
                "extraTriageCapacity": 0,
                "extraResolutionCapacity": 1,
            },  # noqa: E501
        },
        {
            "alternativeId": "ai-assisted",
            "intervention": {
                "kind": "ai_assisted",
                "stageId": "resolution",
                "coverage": 0.5,
                "processingReduction": 0.4,
                "reviewOverheadMinutes": 0.25,
            },
        },
    ]
    execution = {"itemCount": 20, "runCount": 5, "baseSeed": 20261127}
    scope = {"authorizedProjectKey": "OPS", "authorizedPrincipal": "user-1"}
    transform = client.post(
        "/api/integrations/atlassian/v1/transform",
        json={
            "contractVersion": "cg5.v1",
            "sourceMode": "csv",
            "baselineToken": _token(artifact, request),
            "alternatives": alternatives,
            "execution": execution,
            "experimentId": f"ce1-{name}",
            "requestId": f"req-{name}",
            **scope,
        },
    )
    assert transform.status_code == 200, transform.text
    evidence = transform.json()
    assert evidence["calibratedModelFingerprint"] == artifact.model_fingerprint
    economics = client.post(
        "/api/integrations/atlassian/v1/evaluate-economics",
        json={
            "contractVersion": "cg7.v1",
            "alternatives": alternatives,
            "execution": execution,
            "experimentIdentity": evidence["experimentIdentity"],
            "evidenceToken": evidence["evidenceToken"],
            "assumptions": {
                "schemaVersion": "cg7.v1",
                "currency": "EUR",
                "origin": "csv_exploratory",
                "evaluationBasis": "fixed_workload",
                "expectedDemandPerMonth": 30,
                "evaluationMonths": 12,
                "monthlyStaffCostPerFte": 6500,
                "paidHoursPerMonth": 160,
                "baselineTriageFte": 1,
                "baselineResolutionFte": 1,
                "aiSubscriptionMonthly": 800,
                "aiCostPerAutomatedCase": 0,
                "implementationCost": 12000,
                "realizationMechanism": "none",
                "realizationRate": 0,
                "valueReleasedCapacity": False,
            },
            "constraints": {},
            **scope,
        },
    )
    assert economics.status_code == 200, economics.text
    return evidence, economics.json()


def test_recorded_work_changes_simulation_and_binds_economics(
    monkeypatch: pytest.MonkeyPatch,
) -> None:  # noqa: E501
    from app.integrations import remote_economics, remote_transform

    verified = {"installationId": INSTALLATION, "payload": {}}
    monkeypatch.setattr(
        remote_transform, "verify_forge_invocation_token", lambda *_a, **_k: verified
    )  # noqa: E501
    monkeypatch.setattr(
        remote_economics, "verify_forge_invocation_token", lambda *_a, **_k: verified
    )  # noqa: E501
    client = TestClient(app)
    fast, fast_econ = _run(client, "ce1-fast-recorded-work.csv")
    slow, slow_econ = _run(client, "ce1-slow-recorded-work.csv")
    fast_cycle = fast["baselineMetrics"]["averageCycleTime"]["mean"]
    slow_cycle = slow["baselineMetrics"]["averageCycleTime"]["mean"]
    assert slow_cycle > fast_cycle * 3
    assert fast["experimentIdentity"] != slow["experimentIdentity"]
    for evidence, economics in ((fast, fast_econ), (slow, slow_econ)):
        assert economics["operationalExperimentIdentity"] == evidence["experimentIdentity"]
