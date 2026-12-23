// A frozen copy of strategy/competitor-review as a TypeScript module, kept only to test the observed runner: its code
// steps settle by rule, and a step to consider whose test does not hold is not needed (step-judge-test.ts,
// workflow-module-test.ts). Row D2 deleted the shipped workflow; competitor-review.json beside it is the copy of the
// JSON generated from it. The bodies live in packages/naive/src/functions/strategy/code-steps.ts and the files it lists.

import { code, consider, generate, group, judge, person, workflow } from "../../../../../src/engine/workflow-module.ts";
import { anyClosedWithReason } from "../../../../../src/functions/strategy/any-closed-with-reason.ts";
import { checkSources } from "../../../../../src/functions/strategy/check-sources.ts";
import { nameTheDecision } from "../../../../../src/functions/strategy/name-the-decision.ts";
import { newSignals } from "../../../../../src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.2-analyze-and-evaluate-competition/new-signals.ts";
import { winLoss } from "../../../../../src/functions/strategy/win-loss.ts";

export default workflow({
  id: "competitor-review",
  function: "strategy",
  title: "Review competitors and the customer's alternatives",
  goal: "Each competitor and alternative that bears on an open decision has a current record with its sources, and every finding is attached to the decision it confirms or changes.",
  measures: ["learning"],
  trigger: { kind: "schedule", cadence: "monthly" },
  requires: { records: ["strategy/problem", "strategy/icp"] },
  reads: ["decisions/*", "strategy/icp", "strategy/problem", "product", "purpose/competitor", "purpose/competitor-signals", "sales/opportunities", "validation/*"],
  steps: [
    code("name-the-decision", { do: "Name the open decisions this review serves, those that settle a competitor, a product, a customer profile, the problem, a bet or the value proposition, with the date each is due, and when there is none say so and keep the review to bringing the records up to date." }, nameTheDecision),
    // Who else serves this customer, read from two sources that do not wait on each other: the public web and the
    // venture's own interviews. They are one parallel group, and check-sources is the join, so the source rule is
    // checked once over the competitors and the alternatives together.
    group("who-else-serves-them", [
      generate("identify-competitors", { do: "List who serves the same customer with an offering that can replace the venture's, from public sources only, and write or update one competitor record each, naming every source and the date it was read.", skill: "competitor-research", activity: "1.1.1.1", writes: ["purpose/competitor/[id]"] }),
      generate("identify-alternatives", { do: "List what the customer does today in place of the venture's offering, doing nothing included, from the interview records, and mark each one a guess where no interview says it.", skill: "competitor-research", activity: "1.1.1.3", writes: ["purpose/competitor/[id]"] }),
    ]),
    code("check-sources", { do: "Check that every competitor resting on public sources cites at least one source and that no source is dated after today, and stop the review when one does not." }, checkSources),
    generate("evaluate", { do: "For each competitor that bears on the decision, write what it does and does not do next to the venture's product as the records describe it, and say which claims rest on the competitor's own words.", skill: "competitor-research", activity: "1.1.1.2", writes: ["purpose/competitor/[id]"] }),
    consider(
      generate("predict-next-move", { do: "For each competitor that bears on the decision, write what it is likely to do next from its goals, its assumptions, its present strategy and its capabilities, and what would show the prediction wrong.", skill: "competitor-research", activity: "1.1.1.2" }),
      { why: "What a competitor does next can change what the venture should build or say first.", when: "A signal about a competitor was seen since the last finished review." },
      newSignals,
    ),
    consider(
      person("try-the-product", { do: "Sign up for the competitor's product as an ordinary customer under the venture's real name, use it for the customer's main task, and record what it does." }),
      { why: "A product page says what a competitor claims, and using the product shows what it does." },
    ),
    consider(
      code("win-loss", { do: "Count the won and lost sales that record a reason, by the competitor the buyer chose and by the kind of reason." }, winLoss),
      { why: "Buyers say which alternatives they weighed, which a competitor's site cannot.", when: "At least one won or lost sale records its reason." },
      anyClosedWithReason,
    ),
    consider(
      generate("propose-stance", { do: "Propose the venture's stance toward a competitor (compete, ignore, partner or build on) as a decision for the founder, with the evidence for each option.", skill: "competitor-research", raises: ["strategy-or-constitution"] }),
      { why: "A competitor can also be a supplier, a channel or a partner, and only the founder chooses how to stand toward it.", when: "A competitor that bears on an open decision has no stance on its record." },
    ),
    judge("feed-decisions", { do: "Match each finding of this run to the open decision it bears on, and attach it as evidence where the match is sure.", judge: { questions: "packages/naive/src/engine/feed-decisions.questions.json", detector: "feed-decisions" }, writes: ["decisions/*"] }),
    generate("feed-decisions-write", { do: "For each finding, name the open decision it confirms or changes and add it there as evidence, and raise what to look into next to the strategy lead.", writes: ["decisions/*"], raises: ["set-priorities"] }),
  ],
  done_criteria: [
    { id: "records-valid", kind: "conformance", check: "node packages/naive/src/platform/check-records.ts \"$NAIVE_VENTURE\"" },
    { id: "every-claim-sourced", kind: "review", check: "Does every competitor record written in this review cite a public source and the date it was read, and is every alternative with no interview behind it marked a guess?", reviewer: "strategy-lead" },
  ],
});
