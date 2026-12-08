"""Local design-verification proxy for the Forge Custom UI preview (loopback only).

Runs the real simulation remote routes in-process with the Forge Invocation Token
check replaced, mirroring how the Forge resolver builds request bodies. It exists so
local screenshots show real engine output. It is NOT hosted evidence and must never be
deployed. Usage (repo root, after `pnpm bootstrap`):

    OPSTWIN_ALLOW_DEV_EVIDENCE_KEY=1 .venv/bin/python scripts/forge-preview-remote.py
    cd apps/atlassian-forge/static/transformation-lab && \
      VITE_PREVIEW_REMOTE=http://127.0.0.1:8768 npm run preview:local
"""

from __future__ import annotations

import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "apps" / "simulation-api"))
os.environ.setdefault("OPSTWIN_ALLOW_DEV_EVIDENCE_KEY", "1")

from fastapi.testclient import TestClient  # noqa: E402

from app.integrations import remote_baseline, remote_economics, remote_transform  # noqa: E402
from app.main import app  # noqa: E402

INSTALLATION = "ari:cloud:ecosystem::installation/00000000-0000-4000-8000-000000000000"
SCOPE = {"authorizedProjectKey": "OPS", "authorizedPrincipal": "preview-user"}
VERIFIED = {"installationId": INSTALLATION, "payload": {"principal": {"accountId": "preview-user"}}}
for module in (remote_baseline, remote_transform, remote_economics):
    module.verify_forge_invocation_token = lambda *_a, **_k: VERIFIED  # type: ignore[attr-defined]
CLIENT = TestClient(app)
BASE = "/api/integrations/atlassian/v1"


def _remote(path: str, body: dict[str, Any], **extra: str) -> dict[str, Any]:
    response = CLIENT.post(f"{BASE}/{path}", json={k: v for k, v in body.items() if v is not None})
    payload = response.json()
    if response.status_code != 200:
        error = payload.get("error", {})
        return {
            "status": "failed",
            "classification": "remote_error",
            "message": error.get("message", "Remote error."),
        }  # noqa: E501
    return {"status": "ok", "evidence": payload, **extra}


def handle(name: str, payload: dict[str, Any]) -> dict[str, Any]:
    if name == "constructBaseline":
        mode = payload.get("sourceMode")
        body: dict[str, Any] = {"contractVersion": "cg7.v1", "sourceMode": mode, **SCOPE}
        if mode == "synthetic":
            body.update(
                fixtureId=payload.get("fixtureId"),
                approveLabAssumptions=payload.get("approveLabAssumptions") is True,
                randomSeed=20260327,
            )  # noqa: E501
        elif mode == "manual":
            body["manual"] = payload.get("manual")
        elif mode == "csv":
            body.update(csvText=payload.get("csvText"), calibration=payload.get("calibration"))
        else:
            return {
                "status": "failed",
                "classification": "invalid_request",
                "message": "Local preview cannot read Jira. Use the hosted app.",
            }  # noqa: E501
        return _remote("construct-baseline", body, mode=mode)
    if name == "runTransformationExperiment":
        mode = payload.get("sourceMode") or "synthetic"
        body = {
            "contractVersion": "cg5.v1",
            "fixtureId": payload.get("fixtureId") if mode == "synthetic" else None,
            "sourceMode": mode,
            "baselineToken": payload.get("baselineToken"),
            "approveLabAssumptions": payload.get("approveLabAssumptions") is True,
            "randomSeed": payload.get("randomSeed", 20260327),
            "alternatives": payload.get("alternatives"),
            "execution": payload.get("execution"),
            "experimentId": payload.get("experimentId"),
            "requestId": payload.get("requestId"),
            **SCOPE,
        }
        return _remote("transform", body)
    if name == "runEconomicEvaluation":
        mode = payload.get("sourceMode")
        body = {
            "contractVersion": "cg7.v1",
            "fixtureId": None if mode in {"manual", "jira", "csv"} else payload.get("fixtureId"),
            "alternatives": payload.get("alternatives"),
            "execution": payload.get("execution"),
            "experimentIdentity": payload.get("experimentIdentity"),
            "evidenceToken": payload.get("evidenceToken"),
            "assumptions": payload.get("assumptions"),
            "constraints": payload.get("constraints") or {},
            "explore": payload.get("explore"),
            **SCOPE,
        }
        return _remote("evaluate-economics", body)
    return {"status": "failed", "message": f"Local preview does not implement {name}."}


class Handler(BaseHTTPRequestHandler):
    def _cors(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "http://127.0.0.1:8767")
        self.send_header("Access-Control-Allow-Headers", "content-type")

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_POST(self) -> None:  # noqa: N802
        name = self.path.rsplit("/", 1)[-1]
        length = int(self.headers.get("content-length") or 0)
        payload = json.loads(self.rfile.read(length) or b"{}")
        body = json.dumps(handle(name, payload)).encode()
        self.send_response(200)
        self._cors()
        self.send_header("content-type", "application/json")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_args: object) -> None:
        return


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8768), Handler).serve_forever()
