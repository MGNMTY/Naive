// capabilities/13-5-4-evolve-and-sustain-km-capabilities as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// 13-5-4-evolve-and-sustain-km-capabilities.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. Every step keeps the engine the JSON declared, and
// no step carries a code body or a test yet, so each one goes to its engine as it did before. A rule a step's
// sentence states in prose belongs in a body or a test here, written one step at a time.

import { consider, generate, judge, person, workflow } from "../../../engine/workflow-module.ts";

export default workflow({
  id: "13-5-4-evolve-and-sustain-km-capabilities",
  function: "capabilities",
  process: "13.5.4",
  title: "Evolve and sustain KM capabilities",
  goal: "The ways the venture keeps knowledge are still being used: each is read against its measure, the ones that are skipped are simplified or dropped, and what the venture now keeps matches what it now needs to answer.",
  measures: ["cost_or_time_saved"],
  trigger: { kind: "request" },
  requires: { meetings: ["capabilities/intake"] },
  reads: ["knowledge/catalog", "system/freshness", "capabilities/processes", "operations/handoff", "decisions/*"],
  steps: [
    generate("enhance-existing-km-approaches", { do: "Read each capture step against its measure, and for every one that is skipped more often than it runs either cut what it asks for or drop it from the process record, saying which and why.", skill: "develop-and-manage-enterprise-wide-knowledge", activity: "13.5.4.1", writes: ["capabilities/processes/[id]"], raises: ["implementation-detail"] }),
    generate("sustain-awareness-and-engagement", { do: "When a question is answered from a record the venture already had, say so in the answer and name the record, so the cost of keeping it is visible to whoever pays it.", skill: "develop-and-manage-enterprise-wide-knowledge", activity: "13.5.4.2", writes: ["operations/handoff/[id]"] }),
    consider(generate("expand-km-infrastructure", { do: "Name where the way knowledge is kept is now too small for the work, a folder nobody can search, a glossary that two functions disagree about, a source list longer than anyone reads, and hand the tool part to the IT function.", skill: "develop-and-manage-enterprise-wide-knowledge", activity: "13.5.4.3", writes: ["operations/handoff/[id]"] }), { why: "What held a one-person venture's knowledge stops holding it once there are more records than one person can remember.", when: "A record could not be found, or two records disagree about the same fact." }),
    judge("feed-decisions", { do: "Match each finding of this run to the open decision it bears on, and attach it as evidence where the match is sure.", judge: { questions: "packages/naive/src/engine/feed-decisions.questions.json", detector: "feed-decisions" }, writes: ["decisions/*"] }),
    person("feed-decisions-write", { do: "Raise to the founder any record the venture should stop keeping or archive, since removing knowledge cannot be undone, and to the strategy lead what to simplify next.", writes: ["decisions/*"], raises: ["irreversible-data-change", "set-priorities"] }),
    judge("skipped-steps-settled", { do: "Hold what this run wrote to strategy-lead's review: has every capture step that is skipped more often than it runs been either simplified or dropped, with the reason written? Unless the answer is yes, file an open decision for the founder that carries strategy-lead's recommendation.", judge: { questions: [{ id: "skipped-steps-settled", type: "Noul", criteria: "Has every capture step that is skipped more often than it runs been either simplified or dropped, with the reason written?" }], detector: "step-criteria" }, writes: ["decisions/*"] }),
  ],
});
