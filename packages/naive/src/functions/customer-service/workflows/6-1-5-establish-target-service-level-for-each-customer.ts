// customer-service/6-1-5-establish-target-service-level-for-each-customer as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// 6-1-5-establish-target-service-level-for-each-customer.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. Every step keeps the engine the JSON declared, and
// no step carries a code body or a test yet, so each one goes to its engine as it did before. A rule a step's
// sentence states in prose belongs in a body or a test here, written one step at a time.

import { generate, judge, workflow } from "../../../engine/workflow-module.ts";

export default workflow({
  id: "6-1-5-establish-target-service-level-for-each-customer",
  function: "customer-service",
  process: "6.1.5",
  title: "Establish target service level for each customer segment",
  goal: "Every customer segment the records name has a first response and a resolution target in the support policy, and the cases say whether today's replies meet it.",
  measures: ["usage_or_adoption", "revenue"],
  trigger: { kind: "request" },
  requires: { meetings: ["customer-service/intake"] },
  reads: ["support/policy", "support/cases", "customers", "foundation/icp", "deals", "money"],
  steps: [
    generate("name-the-segments", { do: "List the customer segments from the ICP and the customer records, with how many customers and how much revenue each holds, and say which segment each open case belongs to.", skill: "develop-customer-service-strategy" }),
    generate("measure-today", { do: "For each segment count the median and the worst first response and resolution time from the closed cases, and the share answered inside whatever target the policy states now.", skill: "develop-customer-service-strategy" }),
    generate("propose-targets", { do: "Propose a first response and a resolution target per segment with what meeting it would cost in the founder's hours, and raise it for the founder, because a target told to customers is a promise.", skill: "develop-customer-service-strategy", writes: ["support/policy"], raises: ["public-commitment"] }),
    judge("feed-decisions", { do: "Match each finding of this run to the open decision it bears on, and attach it as evidence where the match is sure.", judge: { questions: "packages/naive/src/engine/feed-decisions.questions.json", detector: "feed-decisions" }, writes: ["decisions/*"] }),
    generate("feed-decisions-write", { do: "Record the proposed targets next to what the cases show today, name the decision they bear on, and recommend to the growth lead which segment's target to meet first.", writes: ["decisions/*"], raises: ["set-priorities"] }),
    judge("targets-per-segment", { do: "Hold what this run wrote to growth-lead's review: does every segment have a target in the policy, and is each target reported next to what the closed cases show the venture achieves today? Unless the answer is yes, file an open decision for the founder that carries growth-lead's recommendation.", judge: { questions: [{ id: "targets-per-segment", type: "Noul", criteria: "Does every segment have a target in the policy, and is each target reported next to what the closed cases show the venture achieves today?" }], detector: "step-criteria" }, writes: ["decisions/*"] }),
  ],
});
