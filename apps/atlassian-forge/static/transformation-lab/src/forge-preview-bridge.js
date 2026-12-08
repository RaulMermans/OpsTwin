// Local Custom UI preview only. Production Forge builds resolve @forge/bridge.
// Optional: scripts/forge-preview-remote.py runs the real remote routes on loopback for design checks.
const PREVIEW_REMOTE = import.meta.env.VITE_PREVIEW_REMOTE;

export async function invoke(name, payload) {
  if (name === "getLabIdentity") {
    return { product: "OpsTwin for Jira", sprint: "CG-8 · PX-1", projectKey: "OPS", accountIdPresent: true };
  }
  if (name === "getProjectSnapshot") {
    return { classification: "ok", name: "OPS local preview", projectKey: "OPS", message: null };
  }
  if (name === "getRequestTypes") {
    return { serviceDeskId: "preview" };
  }
  if (PREVIEW_REMOTE) {
    const response = await fetch(`${PREVIEW_REMOTE}/invoke/${name}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload ?? {}),
    });
    return response.json();
  }
  return { status: "failed", message: "Local preview cannot call the Forge remote. Hosted lab capabilities are unchanged." };
}

export const view = {
  theme: { enable: async () => {} },
  getContext: async () => ({ extension: { type: "jira:projectPage" } }),
};
