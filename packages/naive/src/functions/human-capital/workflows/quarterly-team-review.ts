// human-capital/quarterly-team-review as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// quarterly-team-review.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. Every step keeps the engine the JSON declared, and
// no step carries a code body or a test yet, so each one goes to its engine as it did before. A rule a step's
// sentence states in prose belongs in a body or a test here, written one step at a time.

import { generate, judge, person, workflow } from "../../../engine/workflow-module.ts";

export default workflow({
  id: "quarterly-team-review",
  function: "human-capital",
  title: "Review the team plan each quarter",
  goal: "Every role has been tested again against what agents can now do, every contractor against the classification test, and each proposed opening is decided or open with its cost.",
  measures: ["cost_or_time_saved", "compliance_met"],
  trigger: { kind: "schedule", cadence: "quarterly" },
  reads: ["people", "people/team-plan", "people/founders", "foundation/goals", "purpose/money/summary"],
  steps: [
    person("recheck-roles", { do: "For each role, check again whether an agent can now do the work, using the capability register's dated entries, as a proposed decision for the founder: only a person writes the team plan, because it sets every agent's reach.", skill: "team-design" }),
    person("recheck-contractors", { do: "Apply the behavioral, financial and relationship test to every contractor and raise any that looks like employment.", raises: ["legal-or-terms"] }),
    generate("propose-openings", { do: "Propose any person role the goals need, with its cost at about 1.4 times wages and a recruiting brief, as a decision for the founder.", skill: "recruiting", writes: ["decisions/*"], raises: ["strategy-or-constitution", "spend-money", "public-commitment"] }),
    generate("update-people", { do: "Update the people record with every change since last quarter.", writes: ["people"] }),
    judge("openings-decided-or-open", { do: "Hold what this run wrote to strategy-lead's review: is every proposed role either decided by the founder or open as a decision with its cost and the agent alternative? Unless the answer is yes, file an open decision for the founder that carries strategy-lead's recommendation.", judge: { questions: [{ id: "openings-decided-or-open", type: "Noul", criteria: "Is every proposed role either decided by the founder or open as a decision with its cost and the agent alternative?" }], detector: "step-criteria" }, writes: ["decisions/*"] }),
  ],
});
