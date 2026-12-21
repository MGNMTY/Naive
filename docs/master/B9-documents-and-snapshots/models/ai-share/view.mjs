export const title = "A publication under the AI publication policy";
export const state = (v) => ({
  unpublished: "Unpublished", requested: "Requested, waiting on approvers",
  deploying: "Decided, deploying", live: "Live", stale: "Live, records moved",
}[v.pub]);
export const step = (a, f, t) => {
  const name = a.replace(/\(.*$/, "");
  if (name === "Done" || name === "Detect") return null;
  if (name === "Edit" || name === "AgentDraftAccepted" || name === "PersonRewrites")
    return t.ai > f.ai ? "an agent's draft is accepted into a bound record" : "a person rewrites agent-written words";
  return {
    SetPolicy: "a person signs a new policy",
    Request: "a person asks to publish these bytes [within the cap]",
    Decide: "a person decides the public-commitment decision",
    Deploy: t.pub === "live" ? "the publisher deploys and reads back" : "the policy or bytes changed since the request: decide again",
  }[name] ?? name;
};
