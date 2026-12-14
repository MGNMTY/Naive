// it/quarterly-access-review as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// quarterly-access-review.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. Every step keeps the engine the JSON declared, and
// no step carries a code body or a test yet, so each one goes to its engine as it did before. A rule a step's
// sentence states in prose belongs in a body or a test here, written one step at a time.

import { code, generate, judge, passes, person, workflow } from "../../../engine/workflow-module.ts";
import { checkConnections } from "../../../checks/check-connections.ts";

export default workflow({
  id: "quarterly-access-review",
  function: "it",
  title: "Review access and tools each quarter",
  goal: "No person or agent role holds a scope its work did not use this quarter, every leaver's access is revoked, and every widening, paid plan or new term is open as a decision.",
  measures: ["compliance_met", "cost_or_time_saved"],
  trigger: { kind: "schedule", cadence: "quarterly" },
  reads: ["it/connections", "finance/spend", "people/team-plan", "governance/delegation", "knowledge/knowledge-sources"],
  steps: [
    generate("review-scopes", { do: "For each connection, compare the scopes each person and agent role holds with what its work used this quarter, and remove what was not used.", skill: "access-review", writes: ["it/connections/[id]"], raises: ["security-tightening"] }),
    judge("check-leavers", { do: "Check that every person who left and every retired agent role has no remaining access, and revoke what remains.", judge: { questions: [{ id: "meets", type: "Noul", criteria: "Check that every person who left and every retired agent role has no remaining access, and revoke what remains." }], detector: "step-criteria" }, skill: "access-review", writes: ["it/connections/[id]"], raises: ["security-tightening"] }),
    person("check-baseline", { do: "Check MFA, credential rotation dates and the last tested restore of the venture's records, and prepare a decision for anything that needs wider access, a paid plan or new terms.", skill: "access-review", raises: ["security-loosening", "spend-money", "legal-or-terms"] }),
    judge("match-spend", { do: "Compare the connections with the spend register and flag any paid tool with no connection or no use, proposing cancel, downgrade or keep for the founder.", judge: { questions: "packages/naive/src/engine/spend-match.questions.json", detector: "spend-match" }, raises: ["cancel-or-downgrade"] }),
    generate("propose-order", { do: "Propose the order of this quarter's IT fixes to the product lead, worst exposure first.", raises: ["set-priorities"] }),
    code("connections-valid", { do: "Check every connection of the business against the capability cluster catalog: each action that sends, pays or signs names its approval class, and no connection claims a field another source owns." }, passes("check-connections", checkConnections)),
    judge("least-privilege", { do: "Hold what this run wrote to product-lead's review: does every agent role hold its own credential with no scope it did not use this quarter, and is every widening open as a decision for the founder? Unless the answer is yes, file an open decision for the founder that carries product-lead's recommendation.", judge: { questions: [{ id: "least-privilege", type: "Noul", criteria: "Does every agent role hold its own credential with no scope it did not use this quarter, and is every widening open as a decision for the founder?" }], detector: "step-criteria" }, writes: ["decisions/*"] }),
  ],
});
