// marketing-and-sales/campaign-daily-review as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// campaign-daily-review.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. What moved from prose into code: counting the leads
// and the replies since the campaign opened, by channel, is arithmetic over the opportunities and the open campaign
// time box. The comparison the step asks for is the counts set beside the campaign's goal, because that goal is one
// sentence a person wrote and nothing parses a pace out of it; whether the campaign is falling short is judged in
// propose-change, which is where the step that acts on it already sits.

import { code, generate, judge, workflow } from "../../../engine/workflow-module.ts";
import { countResponses } from "../../../engine/element-code/marketing-and-sales.ts";

export default workflow({
  id: "campaign-daily-review",
  function: "marketing-and-sales",
  title: "Review an open campaign each day",
  goal: "Every lead the open campaign brought in has an opportunity and a reply sent or drafted, and the campaign is compared with the pace its goal needs.",
  measures: ["revenue", "usage_or_adoption"],
  trigger: { kind: "schedule", cadence: "daily", during: "campaign" },
  reads: ["operations/time-box/[id]", "sales/opportunities", "foundation/icp", "governance/publication-policy"],
  steps: [
    code("count-responses", { do: "Count the leads and replies that came in since the campaign started, by channel, and compare them with the campaign's goal.", skill: "pipeline-review" }, countResponses),
    judge("screen-leads", { do: "Screen each new lead with no first response: is it a prospective buyer, and does it ask for an answer right away.", judge: { questions: "packages/naive/src/engine/lead-screen.questions.json", detector: "lead-screen" } }),
    generate("answer-leads", { do: "For each new lead with no first response that the screen did not screen out, write the opportunity and draft the reply for the founder to send.", skill: "pipeline-review", writes: ["sales/opportunities/[id]"], raises: ["public-commitment"] }),
    generate("propose-change", { do: "When responses fall short of the goal's pace, propose to the growth lead one change to the message or the channel for tomorrow.", raises: ["set-priorities"] }),
  ],
  done_criteria: [
    { id: "records-valid", kind: "conformance", check: "node packages/naive/src/platform/check-records.ts \"$NAIVE_VENTURE\"" },
    { id: "every-lead-answered", kind: "review", check: "Does every lead that came in during the campaign have an opportunity and a reply sent or drafted?", reviewer: "growth-lead" },
  ],
});
