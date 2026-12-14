// it/8-4-4-manage-business-information as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// 8-4-4-manage-business-information.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. Every step keeps the engine the JSON declared, and
// no step carries a code body or a test yet, so each one goes to its engine as it did before. A rule a step's
// sentence states in prose belongs in a body or a test here, written one step at a time.

import { code, consider, generate, judge, passes, workflow } from "../../../engine/workflow-module.ts";
import { checkConnections } from "../../../checks/check-connections.ts";

export default workflow({
  id: "8-4-4-manage-business-information",
  function: "it",
  process: "8.4.4",
  title: "Manage business information",
  goal: "Every feed into the venture's records is running and current, every reader holds only the access the rule allows, and every stale feed, broken export and unused permission is named with its fix.",
  measures: ["compliance_met", "cost_or_time_saved"],
  trigger: { kind: "request" },
  requires: { meetings: ["it/intake"] },
  reads: ["it/connections", "knowledge/knowledge-sources", "knowledge/freshness-log", "purpose/data-stream", "governance/delegation", "people/team-plan", "decisions/*"],
  steps: [
    code("monitor-information", { do: "Check each record type and feed against its freshness rule, list the records that are stale, the feeds that have written nothing since the last run and the fields that disagree between two systems, and put the list on the handoff with the date each was checked.", skill: "manage-information", activity: "8.4.4.1", writes: ["operations/handoff/[id]"] }),
    generate("maintain-feeds", { do: "Repair what can be repaired without new access (rerun the export, refresh the sync, fix the field mapping), and record on each connection when it last ran, what it wrote and what it still cannot reach.", skill: "manage-information", activity: "8.4.4.2", writes: ["it/connections/[id]"], raises: ["domain-fact"] }),
    consider(generate("usage-audits", { do: "Read the access logs each connection exposes and compare who and which agent role actually read or wrote each kind of record this period with the rule for it, listing every read nobody expected and every permission nobody used, as the access-review skill sets out.", skill: "manage-information", activity: "8.4.4.3", writes: ["operations/handoff/[id]"] }), { why: "An access rule nobody audits is a rule in writing only, and an unexpected read is the first sign of a leak.", when: "A connection exposes an access log, or the venture holds a customer's or an employee's personal data." }),
    generate("administer-access", { do: "Remove from each connection the read and write permissions the audit found unused, record the narrowed scope, and bring every request for wider access to the founder with the reason and the narrowest scope that would do.", skill: "manage-information", activity: "8.4.4.4", writes: ["it/connections/[id]"], raises: ["security-tightening", "security-loosening"] }),
    judge("feed-decisions", { do: "Match each finding of this run to the open decision it bears on, and attach it as evidence where the match is sure.", judge: { questions: "packages/naive/src/engine/feed-decisions.questions.json", detector: "feed-decisions" }, writes: ["decisions/*"] }),
    generate("feed-decisions-write", { do: "Add each unrepaired feed and each unexpected read as evidence to the decision it bears on, and raise to the product lead the order of the fixes, worst exposure and most-used record first.", writes: ["decisions/*"], raises: ["set-priorities"] }),
    code("connections-valid", { do: "Check every connection of the business against the capability cluster catalog: each action that sends, pays or signs names its approval class, and no connection claims a field another source owns." }, passes("check-connections", checkConnections)),
    judge("feeds-current", { do: "Hold what this run wrote to product-lead's review: does every feed say when it last ran and what it wrote, is every stale record either refreshed or named with its reason, and is every widening of access open as a decision rather than applied? Unless the answer is yes, file an open decision for the founder that carries product-lead's recommendation.", judge: { questions: [{ id: "feeds-current", type: "Noul", criteria: "Does every feed say when it last ran and what it wrote, is every stale record either refreshed or named with its reason, and is every widening of access open as a decision rather than applied?" }], detector: "step-criteria" }, writes: ["decisions/*"] }),
  ],
});
