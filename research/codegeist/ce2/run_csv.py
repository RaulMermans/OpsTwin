"""Capture controlled CSV lineage and outcomes through existing engines."""

from __future__ import annotations

import importlib.util
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
API = ROOT / "apps" / "simulation-api"
sys.path.insert(0, str(API))
source = API / "tests" / "test_ce1_recorded_work.py"
spec = importlib.util.spec_from_file_location("ce1_csv_journey", source)
assert spec and spec.loader
journey = importlib.util.module_from_spec(spec)
spec.loader.exec_module(journey)

from app.integrations.csv_events import parse_csv_event_log  # noqa: E402
from app.integrations.baselines import BaselineConstructRequest, construct_baseline  # noqa: E402
from app.interventions.catalog import (  # noqa: E402
    AssistedIntervention, CapacityIntervention, ExperimentExecution, NamedAlternative,
)
from app.interventions.execute import run_multi_intervention_experiment  # noqa: E402
from app.domain.decision import DecisionAssumptions  # noqa: E402
from app.economics.decision import DecisionEvaluationRequest, evaluate_decision  # noqa: E402

ALTERNATIVES = [
    NamedAlternative(alternative_id="human-expansion", intervention=CapacityIntervention(extra_triage_capacity=0, extra_resolution_capacity=1)),
    NamedAlternative(alternative_id="ai-assisted", intervention=AssistedIntervention(stage_id="resolution")),
]
EXECUTION = ExperimentExecution(item_count=20, run_count=5, base_seed=20261127)


def main() -> None:
    rows = {}
    for label in ("fast", "slow"):
        name = f"ce1-{label}-recorded-work.csv"
        snapshot = parse_csv_event_log(journey._csv(name))
        artifact, _ = journey._build(name)
        evidence = run_multi_intervention_experiment(
            artifact, ALTERNATIVES, EXECUTION, fixture_id=None,
            experiment_id=f"ce2-csv-{label}", source_mode="csv", synthetic=False,
        )
        assumptions = DecisionAssumptions(
            origin="csv_exploratory", evaluation_basis="fixed_workload",
            evaluation_months=12, expected_demand_per_month=30,
            baseline_triage_fte=1, baseline_resolution_fte=1,
            monthly_staff_cost_per_fte=6500, ai_subscription_monthly=800,
            implementation_cost=12000, realization_mechanism="none", realization_rate=0,
        )
        economics = evaluate_decision(DecisionEvaluationRequest(
            alternatives=ALTERNATIVES, execution=EXECUTION,
            experiment_identity=evidence.experiment_identity, evidence=evidence,
            assumptions=assumptions,
        ))
        rows[label] = {
            "file": str((journey.FIXTURES / name).relative_to(ROOT)),
            "snapshotFingerprint": snapshot["contentFingerprint"],
            "modelFingerprint": artifact.model_fingerprint,
            "readiness": artifact.readiness_status,
            "parameters": [{"id": p.parameter_id, "value": p.value, "origin": p.origin,
                            "method": p.estimation_method, "sampleSize": p.sample_size}
                           for p in artifact.parameter_estimates
                           if p.parameter_id in {"arrival.mean_interarrival_time", "triage.processing_time.mean", "resolution.processing_time.mean"}],
            "experimentIdentity": evidence.experiment_identity,
            "baselineCycleMinutes": evidence.baseline_metrics["averageCycleTime"].mean,
            "alternatives": {item.alternative_id: item.system_metrics["averageCycleTime"].mean for item in evidence.alternatives},
            "integrity": evidence.integrity_status,
            "financialIllustration": {
                "assumptions": assumptions.model_dump(by_alias=True),
                "operationalExperimentIdentity": economics.operational_experiment_identity,
                "economicEvaluationIdentity": economics.economic_evaluation_identity,
                "strategies": [item.model_dump(by_alias=True) for item in economics.strategies],
            },
        }
    unconfirmed, _ = journey._build("ce1-slow-recorded-work.csv", use_work=False, confirm=False)
    rows["negativeControl"] = {
        stage: {"value": journey._estimate(unconfirmed, f"{stage}.processing_time.mean").value,
                "method": journey._estimate(unconfirmed, f"{stage}.processing_time.mean").estimation_method}
        for stage in ("triage", "resolution")
    }
    # Seven complete cases produce fewer than eight training episodes per stage.
    lines = journey._csv("ce1-slow-recorded-work.csv").splitlines()
    short_csv = "\n".join([lines[0], *[line for line in lines[1:] if int(line.split(",", 1)[0].split("-")[1]) <= 7]]) + "\n"
    short_snapshot = parse_csv_event_log(short_csv)
    short_artifact, _ = construct_baseline(BaselineConstructRequest(
        source_mode="csv", csv_text=short_csv,
        calibration=journey._calibration(short_snapshot, use_work=True, confirm=True),
    ))
    rows["insufficientEvidence"] = {
        "caseCount": 7,
        "triage": {"value": journey._estimate(short_artifact, "triage.processing_time.mean").value,
                   "method": journey._estimate(short_artifact, "triage.processing_time.mean").estimation_method},
        "resolution": {"value": journey._estimate(short_artifact, "resolution.processing_time.mean").value,
                       "method": journey._estimate(short_artifact, "resolution.processing_time.mean").estimation_method},
    }
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    output = {"sourceRevision": revision, "evidenceCategory": "controlled_local_csv_engine_experiment", "execution": EXECUTION.model_dump(by_alias=True),
              "interventions": [item.model_dump(by_alias=True) for item in ALTERNATIVES], "rows": rows}
    path = Path(__file__).with_name("results") / "csv-evidence.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(output, indent=2, sort_keys=True) + "\n")
    print(json.dumps({"path": str(path.relative_to(ROOT)), "rows": rows}, indent=2))


if __name__ == "__main__":
    main()
