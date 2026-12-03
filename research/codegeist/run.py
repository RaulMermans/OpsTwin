"""CG-8 offline research on the existing intervention + economic engines.

Fixed-workload comparisons. Do not treat throughput as monthly steady-state.
"""

from __future__ import annotations

import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "research" / "codegeist"
API = ROOT / "apps" / "simulation-api"
if str(API) not in sys.path:
    sys.path.insert(0, str(API))

from app.calibration.manual import ManualBaselineSpec, construct_manual_artifact  # noqa: E402
from app.domain.decision import BreakEvenExploreRequest, DecisionAssumptions  # noqa: E402
from app.economics.decision import DecisionEvaluationRequest, evaluate_decision  # noqa: E402
from app.interventions.catalog import (  # noqa: E402
    AssistedIntervention,
    CapacityIntervention,
    ExperimentExecution,
    HybridIntervention,
    NamedAlternative,
    hybrid_compatible,
)
from app.interventions.execute import run_multi_intervention_experiment  # noqa: E402

SEED = 20261127
SWEEP = ExperimentExecution(item_count=40, run_count=5, base_seed=SEED)
CONFIRM = ExperimentExecution(item_count=80, run_count=8, base_seed=SEED)
HUMAN = NamedAlternative(
    alternative_id="human-expansion",
    intervention=CapacityIntervention(extra_triage_capacity=1, extra_resolution_capacity=1),
)
AI = NamedAlternative(alternative_id="ai-assisted", intervention=AssistedIntervention())
HYBRID = NamedAlternative(alternative_id="hybrid", intervention=HybridIntervention())
STANDARD = [HUMAN, AI, HYBRID]


def git_sha() -> str:
    result = subprocess.run(
        ["git", "rev-parse", "HEAD"], cwd=ROOT, check=True, capture_output=True, text=True
    )
    return result.stdout.strip()


def packed(metric) -> dict | None:
    if metric is None:
        return None
    return {
        "mean": metric.mean,
        "p50": metric.p50,
        "lower": metric.lower,
        "upper": metric.upper,
        "unit": metric.unit,
    }


def nest(mapping: dict) -> dict:
    return {key: {inner: packed(value) for inner, value in row.items()} for key, row in mapping.items()}


def compact(evidence) -> dict:
    return {
        "experimentId": evidence.experiment_id,
        "experimentIdentity": evidence.experiment_identity,
        "sourceMode": evidence.source_mode,
        "status": evidence.experiment_status,
        "integrity": evidence.integrity_status,
        "measurementMode": evidence.measurement_mode,
        "exploratory": evidence.exploratory,
        "historicallyAdequate": evidence.historically_adequate,
        "modelFingerprint": evidence.executed_model_fingerprint,
        "hybridCompatible": evidence.baseline_inventory.get("hybridCompatible"),
        "inventory": evidence.baseline_inventory,
        "execution": evidence.experiment.model_dump(by_alias=True),
        "baseline": {
            "system": {key: packed(value) for key, value in evidence.baseline_metrics.items()},
            "stages": nest(evidence.baseline_stage_metrics),
            "resources": nest(evidence.baseline_resource_metrics),
        },
        "alternatives": [
            {
                "id": item.alternative_id,
                "kind": item.intervention_kind,
                "status": item.status,
                "message": item.message,
                "pImprovement": item.probability_of_improvement,
                "system": {key: packed(value) for key, value in item.system_metrics.items()},
                "stages": nest(item.stage_metrics),
                "resources": nest(item.resource_metrics),
                "pairedCycle": packed(item.paired_cycle_time),
            }
            for item in evidence.alternatives
        ],
    }


def reference(**overrides) -> ManualBaselineSpec:
    body = dict(
        expected_volume=800,
        observation_days=30,
        operating_hours_per_day=8,
        triage_capacity=1,
        resolution_capacity=1,
        triage_mean_minutes=12,
        resolution_mean_minutes=40,
        triage_to_resolution_probability=0.9,
        sla_minutes=240,
        random_seed=SEED,
    )
    body.update(overrides)
    return ManualBaselineSpec(**body)


def run_case(experiment_id: str, spec: ManualBaselineSpec, alts: list[NamedAlternative], execution: ExperimentExecution) -> dict:
    started = time.perf_counter()
    artifact = construct_manual_artifact(spec)
    if artifact.constructed_model is None:
        raise RuntimeError("manual model did not construct")
    evidence = run_multi_intervention_experiment(
        artifact,
        alts,
        execution,
        fixture_id=None,
        experiment_id=experiment_id,
        source_mode="manual",
        synthetic=False,
    )
    return {
        "experimentId": experiment_id,
        "runtimeSeconds": round(time.perf_counter() - started, 3),
        "spec": spec.model_dump(by_alias=True),
        "hybridCompatible": hybrid_compatible(artifact.constructed_model),
        "interventions": [item.model_dump(by_alias=True) for item in alts],
        "evidence": compact(evidence),
        "_raw": evidence,
        "_artifact": artifact,
    }


def write_json(path: Path, payload) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n")


def svg_bars(path: Path, title: str, series: list[tuple[str, float]]) -> None:
    width, height = 720, 280
    values = [max(item[1], 0.0) for item in series]
    peak = max(values) if values else 1.0
    bar_w = 80
    gap = 40
    origin_x, origin_y = 80, 230
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',
        "<rect width='100%' height='100%' fill='#f7f8f9'/>",
        f"<text x='24' y='28' font-family='sans-serif' font-size='16'>{title}</text>",
        "<text x='24' y='48' font-family='sans-serif' font-size='11' fill='#626f86'>Fixed-workload mean cycle time (minutes). Not a monthly forecast.</text>",
    ]
    colors = ["#44546F", "#0C66E4", "#5E4DB2", "#E56910", "#6B778C"]
    for index, (label, value) in enumerate(series):
        x = origin_x + index * (bar_w + gap)
        h = 0 if peak == 0 else (value / peak) * 160
        y = origin_y - h
        parts.append(f"<rect x='{x}' y='{y}' width='{bar_w}' height='{h}' fill='{colors[index % len(colors)]}'/>")
        parts.append(f"<text x='{x + bar_w / 2}' y='{y - 8}' text-anchor='middle' font-size='11' font-family='sans-serif'>{value:.1f}</text>")
        parts.append(f"<text x='{x + bar_w / 2}' y='{origin_y + 18}' text-anchor='middle' font-size='11' font-family='sans-serif'>{label}</text>")
    parts.append("</svg>")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(parts) + "\n")


def cycle_row(result: dict) -> list[tuple[str, float]]:
    evidence = result["evidence"]
    rows = [("baseline", evidence["baseline"]["system"]["averageCycleTime"]["mean"])]
    for item in evidence["alternatives"]:
        mean = (item["system"].get("averageCycleTime") or {}).get("mean")
        if mean is not None:
            rows.append((item["id"], mean))
    return rows


def economics_for(result: dict, assumptions: DecisionAssumptions, explore=None):
    evidence = result["_raw"]
    return evaluate_decision(
        DecisionEvaluationRequest(
            alternatives=STANDARD,
            execution=evidence.experiment,
            experiment_identity=evidence.experiment_identity,
            evidence=evidence,
            assumptions=assumptions,
            explore=explore,
        )
    )


def main() -> None:
    sha = git_sha()
    results_dir = OUT / "results"
    figures = OUT / "figures"
    configs = OUT / "experiment-configs"
    started = time.perf_counter()
    meta = {
        "sourceRevision": sha,
        "seed": SEED,
        "measurementMode": "fixed_workload",
        "sweep": SWEEP.model_dump(by_alias=True),
        "confirmation": CONFIRM.model_dump(by_alias=True),
        "note": "Finite Poisson arrivals until empty. Completions are comparable; throughput is not a period rate.",
    }
    write_json(configs / "reference.json", {"revision": sha, "reference": reference().model_dump(by_alias=True), "standardInterventions": [item.model_dump(by_alias=True) for item in STANDARD]})

    demand_levels = [100, 300, 500, 800, 1200]
    demand_rows = []
    demand_800 = None
    for volume in demand_levels:
        result = run_case(f"cg8-e1-demand-{volume}", reference(expected_volume=volume), STANDARD, SWEEP)
        demand_rows.append({key: value for key, value in result.items() if not key.startswith("_")})
        if volume == 800:
            demand_800 = result
        svg_bars(figures / f"e1-demand-{volume}.svg", f"Demand {volume} / 30 days", cycle_row(result))
    write_json(results_dir / "experiment-1-demand.json", {"meta": meta, "runs": demand_rows})

    confirm = run_case("cg8-e1-confirm-800-80x8", reference(), STANDARD, CONFIRM)
    write_json(results_dir / "experiment-1-confirm-80x8.json", {key: value for key, value in confirm.items() if not key.startswith("_")} | {"meta": meta})
    svg_bars(figures / "e1-confirm-800-80x8.svg", "800 demand, 80×8 confirmation", cycle_row(confirm))

    bottleneck_specs = {
        "triage-constrained": reference(triage_capacity=1, resolution_capacity=3, triage_mean_minutes=40, resolution_mean_minutes=12),
        "resolution-constrained": reference(),
        "balanced": reference(triage_capacity=2, resolution_capacity=2, expected_volume=400),
        "underutilized": reference(triage_capacity=3, resolution_capacity=3, expected_volume=100, triage_mean_minutes=8, resolution_mean_minutes=12),
    }
    targeting = [
        NamedAlternative(alternative_id="human-triage", intervention=CapacityIntervention(extra_triage_capacity=1, extra_resolution_capacity=0)),
        NamedAlternative(alternative_id="human-resolution", intervention=CapacityIntervention(extra_triage_capacity=0, extra_resolution_capacity=1)),
        NamedAlternative(alternative_id="ai-triage", intervention=AssistedIntervention(stage_id="triage")),
    ]
    targeting_resolution_ai = [
        NamedAlternative(alternative_id="ai-resolution", intervention=AssistedIntervention(stage_id="resolution")),
        NamedAlternative(alternative_id="hybrid", intervention=HybridIntervention()),
        NamedAlternative(alternative_id="human-expansion", intervention=CapacityIntervention(extra_triage_capacity=1, extra_resolution_capacity=1)),
    ]
    bottleneck_rows = []
    for name, spec in bottleneck_specs.items():
        first = run_case(f"cg8-e2-{name}-a", spec, targeting, SWEEP)
        second = run_case(f"cg8-e2-{name}-b", spec, targeting_resolution_ai, SWEEP)
        bottleneck_rows.append(
            {
                "configuration": name,
                "a": {key: value for key, value in first.items() if not key.startswith("_")},
                "b": {key: value for key, value in second.items() if not key.startswith("_")},
            }
        )
        svg_bars(
            figures / f"e2-{name}.svg",
            f"{name} cycle time",
            cycle_row(first) + [(item[0], item[1]) for item in cycle_row(second) if item[0] != "baseline"],
        )
    write_json(results_dir / "experiment-2-bottleneck.json", {"meta": meta, "runs": bottleneck_rows})

    coverage_alts = [
        NamedAlternative(alternative_id="assisted-low", intervention=AssistedIntervention(coverage=0.25)),
        NamedAlternative(alternative_id="assisted-base", intervention=AssistedIntervention(coverage=0.5)),
        NamedAlternative(alternative_id="assisted-high", intervention=AssistedIntervention(coverage=0.75)),
    ]
    coverage_full = [
        NamedAlternative(alternative_id="assisted-full", intervention=AssistedIntervention(coverage=1.0)),
        NamedAlternative(alternative_id="hybrid-low", intervention=HybridIntervention(auto_complete_fraction=0.1)),
        NamedAlternative(alternative_id="hybrid-base", intervention=HybridIntervention(auto_complete_fraction=0.25)),
    ]
    coverage_top = [
        NamedAlternative(alternative_id="hybrid-high", intervention=HybridIntervention(auto_complete_fraction=0.4)),
        NamedAlternative(alternative_id="human-expansion", intervention=CapacityIntervention(extra_triage_capacity=1, extra_resolution_capacity=1)),
        NamedAlternative(alternative_id="ai-assisted", intervention=AssistedIntervention()),
    ]
    spec800 = reference()
    e3 = [
        run_case("cg8-e3-coverage-a", spec800, coverage_alts, SWEEP),
        run_case("cg8-e3-coverage-b", spec800, coverage_full, SWEEP),
        run_case("cg8-e3-coverage-c", spec800, coverage_top, SWEEP),
    ]
    write_json(results_dir / "experiment-3-coverage.json", {"meta": meta, "runs": [{k: v for k, v in item.items() if not k.startswith("_")} for item in e3]})
    write_json(configs / "catalog-limits.json", {
        "aiCoverageCatalog": [0.25, 0.5, 0.75, 1.0],
        "hybridAutoCompleteCatalog": [0.1, 0.25, 0.4],
        "unsupported": ["0% AI coverage as an assisted intervention", "100% hybrid auto-complete"],
    })

    assert demand_800 is not None
    illustrative = DecisionAssumptions(
        origin="user_defined_exploratory",
        evaluation_basis="fixed_workload",
        evaluation_months=12,
        expected_demand_per_month=800,
        monthly_staff_cost_per_fte=6500,
        paid_hours_per_month=160,
        baseline_triage_fte=1,
        baseline_resolution_fte=1,
        ai_subscription_monthly=800,
        implementation_cost=12000,
        realization_mechanism="none",
        realization_rate=0,
        value_released_capacity=False,
    )
    economic_rows = []
    for rate, mechanism in [
        (0.0, "none"),
        (0.25, "avoided_hiring"),
        (0.5, "avoided_hiring"),
        (0.75, "avoided_hiring"),
        (1.0, "avoided_hiring"),
    ]:
        assumptions = illustrative.model_copy(update={"realization_rate": rate, "realization_mechanism": mechanism})
        decision = economics_for(demand_800, assumptions)
        economic_rows.append(
            {
                "realizationRate": rate,
                "realizationMechanism": mechanism,
                "evaluationBasis": assumptions.evaluation_basis,
                "result": decision.model_dump(by_alias=True),
            }
        )
    recurring = illustrative.model_copy(
        update={
            "evaluation_basis": "recurring_period",
            "expected_demand_per_month": 800,
            "realization_mechanism": "avoided_hiring",
            "realization_rate": 0.5,
        }
    )
    economic_rows.append(
        {
            "realizationRate": 0.5,
            "realizationMechanism": "avoided_hiring",
            "evaluationBasis": "recurring_period",
            "scalingDisclosure": "Recurring-period cash uses declared monthly demand 800, not 40-item finite-workload throughput multiplied.",
            "result": economics_for(demand_800, recurring).model_dump(by_alias=True),
        }
    )
    write_json(results_dir / "experiment-4-economics.json", {"meta": meta, "assumptionsLabel": "illustrative_not_industry_average", "runs": economic_rows})

    explore_rows = []
    for parameter, low, high, strategy in [
        ("aiSubscriptionMonthly", 0, 5000, "ai-assisted"),
        ("implementationCost", 0, 40000, "ai-assisted"),
        ("realizationRate", 0, 1, "hybrid"),
        ("aiSubscriptionMonthly", 0, 5000, "hybrid"),
    ]:
        decision = economics_for(
            demand_800,
            illustrative.model_copy(update={"realization_mechanism": "avoided_hiring", "realization_rate": 0.5}),
            explore=BreakEvenExploreRequest(strategy_id=strategy, parameter=parameter, low=low, high=high, point_count=7),
        )
        explore_rows.append(
            {
                "strategyId": strategy,
                "parameter": parameter,
                "low": low,
                "high": high,
                "breakEven": None if decision.break_even is None else decision.break_even.model_dump(by_alias=True),
            }
        )
    write_json(results_dir / "experiment-5-breakeven.json", {"meta": meta, "runs": explore_rows})
    write_json(results_dir / "run-summary.json", {
        "meta": meta,
        "runtimeSeconds": round(time.perf_counter() - started, 3),
        "budget": "Sweep 40×5; one 80×8 confirmation at 800 demand. No production limit changes.",
    })
    print(json.dumps({"sha": sha, "seconds": round(time.perf_counter() - started, 3)}, indent=2))


if __name__ == "__main__":
    main()
