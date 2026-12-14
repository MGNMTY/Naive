// human-capital/intake as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// intake.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. Every step keeps the engine the JSON declared, and
// no step carries a code body or a test yet, so each one goes to its engine as it did before. A rule a step's
// sentence states in prose belongs in a body or a test here, written one step at a time.

import { generate, judge, person, workflow } from "../../../engine/workflow-module.ts";

export default workflow({
  id: "intake",
  function: "human-capital",
  title: "Learn who works on the venture",
  goal: "Everyone who works on the venture, person or agent, is recorded with their role and terms, and a team plan is proposed in which every person role says why an agent cannot do the work.",
  measures: ["cost_or_time_saved"],
  trigger: { kind: "intake" },
  reads: ["venture", "people", "people/founders", "people/team-plan", "governance/ownership"],
  steps: [
    generate("read-what-exists", { do: "Read the people, founder and team plan records, and list what is missing, most needed first." }),
    person("ask-founders", { do: "Ask who the founders are, what each one does and which functions each owns, and record them.", ask: true, writes: ["people/founders/[id]", "people"] }),
    person("ask-others", { do: "Ask who else works on the venture, as contractor, advisor or employee, and on what terms; any agreement or grant goes to the founder.", ask: true, writes: ["people"], raises: ["legal-or-terms", "ownership-or-control"] }),
    person("draft-team-plan", { do: "Draft the team plan: the roles the work needs, agent or person for each from the capability register, and the human loops, as a proposed decision for the founder: only a person writes the team plan, because it sets every agent's reach.", skill: "team-design", raises: ["set-priorities"] }),
    generate("summarize", { do: "Summarize for the strategy lead who does what, which roles are open, and why each is a person or an agent.", writes: ["decisions/*"], raises: ["set-priorities"] }),
    judge("roles-justified", { do: "Hold what this run wrote to strategy-lead's review: does every person role in the team plan say why an agent cannot do the work, citing the capability register? Unless the answer is yes, file an open decision for the founder that carries strategy-lead's recommendation.", judge: { questions: [{ id: "roles-justified", type: "Noul", criteria: "Does every person role in the team plan say why an agent cannot do the work, citing the capability register?" }], detector: "step-criteria" }, writes: ["decisions/*"] }),
  ],
});
