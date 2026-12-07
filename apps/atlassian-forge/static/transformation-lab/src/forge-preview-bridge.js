// Local Custom UI preview only. Production Forge builds resolve @forge/bridge.
export async function invoke(name) {
  if (name === "getLabIdentity") {
    return { product: "OpsTwin for Jira", sprint: "CG-8 · PX-1", projectKey: "OPS", accountIdPresent: true };
  }
  if (name === "getProjectSnapshot") {
    return { classification: "ok", name: "OPS local preview", projectKey: "OPS", message: null };
  }
  if (name === "getRequestTypes") {
    return { serviceDeskId: "preview" };
  }
  return { status: "failed", message: "Local preview cannot call the Forge remote. Hosted lab capabilities are unchanged." };
}

export const view = {
  theme: { enable: async () => {} },
  getContext: async () => ({ extension: { type: "jira:projectPage" } }),
};
