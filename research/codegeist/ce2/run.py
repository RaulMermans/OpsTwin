"""Reproduce CE-2's spare-capacity case with the existing CG-8 harness."""

from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
API = ROOT / "apps" / "simulation-api"
sys.path.insert(0, str(API))
SOURCE = ROOT / "research" / "codegeist" / "run.py"
spec = importlib.util.spec_from_file_location("cg8_research", SOURCE)
assert spec and spec.loader
cg8 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cg8)

from app.calibration.catalog import load_fixture, request_for_fixture  # noqa: E402
from app.calibration.workflow import calibrate  # noqa: E402
from app.interventions.catalog import ExperimentExecution  # noqa: E402
from app.interventions.execute import run_multi_intervention_experiment  # noqa: E402
from app.domain.decision import DecisionAssumptions  # noqa: E402
from app.economics.decision import DecisionEvaluationRequest, evaluate_decision  # noqa: E402


def main() -> None:
    fixture_id = "cg5-hybrid-support"
    snapshot = load_fixture(fixture_id, 20260327)
    artifact = calibrate(snapshot, request_for_fixture(fixture_id, snapshot, approve=True))
    execution = ExperimentExecution(item_count=20, run_count=5, base_seed=20261127)
    evidence = run_multi_intervention_experiment(
        artifact,
        cg8.STANDARD,
        execution,
        fixture_id=fixture_id,
        experiment_id="ce2-unnecessary-hire",
        source_mode="synthetic",
        synthetic=True,
    )
    assumptions = DecisionAssumptions(
        origin="synthetic_demonstration", evaluation_basis="fixed_workload",
        evaluation_months=12, expected_demand_per_month=20,
        baseline_triage_fte=4, baseline_resolution_fte=6,
        monthly_staff_cost_per_fte=6500, ai_subscription_monthly=800,
        implementation_cost=12000, realization_mechanism="none", realization_rate=0,
    )
    economics = evaluate_decision(DecisionEvaluationRequest(
        fixture_id=fixture_id, alternatives=cg8.STANDARD, execution=execution,
        experiment_identity=evidence.experiment_identity, evidence=evidence,
        assumptions=assumptions,
    ))
    result = {
        "sourceRevision": cg8.git_sha(),
        "evidenceCategory": "controlled_synthetic_experiment",
        "fixtureId": fixture_id,
        "fixtureSeed": 20260327,
        "snapshotFingerprint": snapshot["contentFingerprint"],
        "modelFingerprint": artifact.model_fingerprint,
        "interventions": [item.model_dump(by_alias=True) for item in cg8.STANDARD],
        "evidence": cg8.compact(evidence),
        "financialIllustration": {
            "assumptions": assumptions.model_dump(by_alias=True),
            "operationalExperimentIdentity": economics.operational_experiment_identity,
            "economicEvaluationIdentity": economics.economic_evaluation_identity,
            "strategies": [item.model_dump(by_alias=True) for item in economics.strategies],
        },
    }
    path = Path(__file__).with_name("results") / "unnecessary-hire.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(result, indent=2, sort_keys=True) + "\n")
    print(json.dumps({
        "path": str(path.relative_to(ROOT)),
        "identity": evidence.experiment_identity,
        "baselineCycle": result["evidence"]["baseline"]["system"]["averageCycleTime"]["mean"],
        "alternatives": {item["id"]: item["system"]["averageCycleTime"]["mean"] for item in result["evidence"]["alternatives"]},
    }, indent=2))


if __name__ == "__main__":
    main()
