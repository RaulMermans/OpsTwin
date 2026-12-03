# Codegeist research (CG-8)

Offline operational-research package for **OpsTwin for Jira**. It uses the existing manual baseline constructor, `cg5.v1` multi-alternative coordinator, and CG-7 economic overlay. It does not change production work budgets.

## Reproduce

From the repository root, with the project virtualenv:

```bash
.venv/bin/python research/codegeist/run.py
```

Outputs:

- `experiment-configs/` — reference spec and catalog limits
- `results/` — machine-readable JSON
- `figures/` — SVG cycle-time charts
- `findings.md` — interpretation

## Measurement

All operational runs are **fixed-workload** finite Poisson arrivals that drain after the last arrival. Completions are comparable across strategies. Throughput and utilization are duration-dependent and are **not** monthly rates. Recurring-period economics, where used, scale from **declared monthly demand**, not from 40-item throughput.

## Bound

Sweep: 40 items × 5 replications, seed `20261127`. Confirmation of the 800-demand reference: 80 items × 8 replications (product maximum). Catalog interventions only.
