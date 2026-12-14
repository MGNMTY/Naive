// human-capital/7-4-3-manage-labor-management-partnerships as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// 7-4-3-manage-labor-management-partnerships.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. Every step keeps the engine the JSON declared, and
// no step carries a code body or a test yet, so each one goes to its engine as it did before. A rule a step's
// sentence states in prose belongs in a body or a test here, written one step at a time.

import { generate, judge, person, workflow } from "../../../engine/workflow-module.ts";

export default workflow({
  id: "7-4-3-manage-labor-management-partnerships",
  function: "human-capital",
  process: "7.4.3",
  title: "Manage labor management partnerships",
  goal: "Every forum where the venture and the people who do its work decide something together is listed with what it may decide, checked against the delegation, and each meeting's date and agreement is recorded.",
  measures: ["compliance_met"],
  trigger: { kind: "request" },
  requires: { meetings: ["human-capital/intake"] },
  reads: ["people", "people/founders", "governance/decision-rights", "governance/delegation", "governance/board", "operations/meeting", "operations/lead", "operations/handoff", "decisions/*"],
  steps: [
    generate("list-the-forums", { do: "List every forum where the venture and the people who do its work decide something together, a founders' meeting, a contractor check-in, a works council, with who sits in it, how often it meets and what it covers.", skill: "manage-employee-relations" }),
    person("define-what-each-decides", { do: "For each forum, write what it may decide and what it only advises on, against `governance/decision-rights` and `governance/delegation`, and flag every claim of authority the delegation does not back.", skill: "manage-employee-relations", raises: ["legal-or-terms"] }),
    generate("keep-the-record", { do: "After each meeting, record on the handoff its date, who was there, what was agreed and what was left open, reading `operations/meeting` for anything already recorded there so nothing is written twice.", skill: "manage-employee-relations" }),
    judge("feed-decisions", { do: "Match each finding of this run to the open decision it bears on, and attach it as evidence where the match is sure.", judge: { questions: "packages/naive/src/engine/feed-decisions.questions.json", detector: "feed-decisions" }, skill: "manage-employee-relations", writes: ["decisions/*"] }),
    generate("feed-decisions-write", { do: "Open a decision for every forum whose authority the delegation does not back and for every agreement that binds the venture, and tell the strategy lead which forum is deciding things nobody delegated to it.", skill: "manage-employee-relations", writes: ["decisions/*"], raises: ["set-priorities"] }),
    judge("authority-backed-by-delegation", { do: "Hold what this run wrote to strategy-lead's review: does every forum's stated authority trace to a live grant in the delegation, or stand as an open decision? Unless the answer is yes, file an open decision for the founder that carries strategy-lead's recommendation.", judge: { questions: [{ id: "authority-backed-by-delegation", type: "Noul", criteria: "Does every forum's stated authority trace to a live grant in the delegation, or stand as an open decision?" }], detector: "step-criteria" }, writes: ["decisions/*"] }),
  ],
});
