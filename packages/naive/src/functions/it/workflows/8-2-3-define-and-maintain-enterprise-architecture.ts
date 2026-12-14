// it/8-2-3-define-and-maintain-enterprise-architecture as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// 8-2-3-define-and-maintain-enterprise-architecture.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. Every step keeps the engine the JSON declared, and
// no step carries a code body or a test yet, so each one goes to its engine as it did before. A rule a step's
// sentence states in prose belongs in a body or a test here, written one step at a time.

import { code, generate, judge, passes, person, workflow } from "../../../engine/workflow-module.ts";
import { checkConnections } from "../../../checks/check-connections.ts";

export default workflow({
  id: "8-2-3-define-and-maintain-enterprise-architecture",
  function: "it",
  process: "8.2.3",
  title: "Define and maintain enterprise architecture",
  goal: "The venture has architecture principles the founder published, a named way a departure from them is approved, and a current picture of which system holds which record and which system may talk to which.",
  measures: ["compliance_met", "cost_or_time_saved"],
  trigger: { kind: "request" },
  requires: { meetings: ["it/intake"] },
  reads: ["venture", "it/connections", "knowledge/knowledge-sources", "knowledge/where-used", "foundation/constraints", "governance/decision-rights", "decisions/*"],
  steps: [
    person("create-and-publish-enterprise-architecture-principles", { do: "Draft candidate architecture principles with what each one forbids (one system of record per fact, a record the venture can export, no system that cannot be left, nothing symbolic outside the term engine), and hand them to the founder, who states and publishes the venture's own.", skill: "develop-and-manage-it-business-strategy", activity: "8.2.3.1", ask: true, writes: ["decisions/*"] }),
    generate("establish-and-operate-enterprise-architecture-governance", { do: "Write on the handoff how an exception to a principle is asked for and approved (who may grant it, for how long, and what has to be true to close it), taking the approver from the venture's decision rights rather than naming one yourself.", skill: "develop-and-manage-it-business-strategy", activity: "8.2.3.2" }),
    generate("research-technologies-to-innovate-it-services-and-solutions", { do: "Research, from public sources only, the technologies that would let the venture own a record it now rents or remove a system it cannot leave, and write each with what it would replace, what it would cost and the licence it carries.", skill: "develop-and-manage-it-business-strategy", activity: "8.2.3.3" }),
    generate("provide-input-to-definition-and-prioritization-of-it-projects", { do: "Write, for the portfolio run, which projects the principles make easy, which they rule out and which would need an exception, and update each connection record with the system of record it is authoritative for.", skill: "develop-and-manage-it-business-strategy", activity: "8.2.3.4", writes: ["it/connections/[id]"] }),
    judge("feed-decisions", { do: "Match each finding of this run to the open decision it bears on, and attach it as evidence where the match is sure.", judge: { questions: "packages/naive/src/engine/feed-decisions.questions.json", detector: "feed-decisions" }, skill: "develop-and-manage-it-business-strategy", writes: ["decisions/*"] }),
    person("feed-decisions-write", { do: "Record the published principles and each needed exception as evidence on the decision it bears on, and raise for the founder any adoption that costs money, accepts terms or drops a system's data.", skill: "develop-and-manage-it-business-strategy", writes: ["decisions/*"], raises: ["new-dependency-free", "spend-money", "legal-or-terms", "irreversible-data-change"] }),
    code("connections-valid", { do: "Check every connection of the business against the capability cluster catalog: each action that sends, pays or signs names its approval class, and no connection claims a field another source owns." }, passes("check-connections", checkConnections)),
    judge("one-system-of-record", { do: "Hold what this run wrote to product-lead's review: did the founder publish the principles, and does every fact the venture keeps name exactly one system as authoritative for it, with each departure recorded as an approved exception? Unless the answer is yes, file an open decision for the founder that carries product-lead's recommendation.", judge: { questions: [{ id: "one-system-of-record", type: "Noul", criteria: "Did the founder publish the principles, and does every fact the venture keeps name exactly one system as authoritative for it, with each departure recorded as an approved exception?" }], detector: "step-criteria" }, writes: ["decisions/*"] }),
  ],
});
