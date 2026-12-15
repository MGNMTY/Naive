// marketing-and-sales/3-4-1-develop-sales-forecast as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// 3-4-1-develop-sales-forecast.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. What moved from prose into code: listing the
// opportunities with their value, stage, source and dates is a query, and saying which periods the records cover
// is arithmetic over those dates. The step also says to name the gaps rather than fill them, and the largest gap
// is a rule of the records themselves: an opportunity keeps `created`, `first_response` and `expected_close` and
// no history of the stages it moved through, so "the dates it moved" is a gap in every business, not in this one.
// Every other step reads the list and judges it, so each one keeps its engine.

import { code, generate, judge, workflow } from "../../../engine/workflow-module.ts";
import { orderInformation } from "../../../engine/element-code/marketing-and-sales.ts";

export default workflow({
  id: "3-4-1-develop-sales-forecast",
  function: "marketing-and-sales",
  process: "3.4.1",
  title: "Develop sales forecast",
  goal: "The venture has one forecast for the period, built from its own closed and open opportunities, with the assumption behind each number, the promotions and events it accounts for, and what would make it wrong.",
  measures: ["revenue"],
  trigger: { kind: "request" },
  requires: { meetings: ["marketing-and-sales/intake"] },
  reads: ["venture", "sales/opportunities", "customers", "money", "product", "markets", "foundation/goals", "operations/time-box", "finance/budget", "decisions/*"],
  steps: [
    code("gather-current-and-historic-order-information", { do: "List every closed and open opportunity with its value, its stage, its source and the dates it moved, say which periods the records actually cover, and name the gaps rather than filling them.", skill: "develop-sales-strategy", activity: "3.4.1.1" }, orderInformation),
    generate("analyze-sales-trends-and-patterns", { do: "From that list work out how many opportunities each period produced, how many closed won, the average value and the days from first contact to close, and say which of these is steady enough to forecast from.", skill: "develop-sales-strategy", activity: "3.4.1.2" }),
    generate("generate-sales-forecast", { do: "Forecast the period from the open pipeline weighted by stage and from the historic close rate separately, show both numbers and the arithmetic, name the assumption each rests on, and give the range rather than a single figure when the records are thin.", skill: "develop-sales-strategy", activity: "3.4.1.3" }),
    generate("analyze-historical-and-planned-promotions-and-events", { do: "List the promotions and events that ran in the periods counted and the ones planned for the period forecast, say what each did to the numbers before, and adjust the forecast only where a past result supports it.", skill: "develop-sales-strategy", activity: "3.4.1.4" }),
    judge("feed-decisions", { do: "Match each finding of this run to the open decision it bears on, and attach it as evidence where the match is sure.", judge: { questions: "packages/naive/src/engine/feed-decisions.questions.json", detector: "feed-decisions" }, skill: "develop-sales-strategy", writes: ["decisions/*"] }),
    generate("feed-decisions-write", { do: "Attach the forecast to the goal and the open decisions it bears on, say plainly which number is a count and which is an assumption, and tell the growth lead what would have to be true for the forecast to hold.", skill: "develop-sales-strategy", writes: ["decisions/*"], raises: ["set-priorities"] }),
  ],
  done_criteria: [
    { id: "records-valid", kind: "conformance", check: "node packages/naive/src/platform/check-records.ts \"$NAIVE_VENTURE\"" },
    { id: "forecast-traceable-to-records", kind: "review", check: "Does the forecast show both the pipeline and the historic close-rate arithmetic with the opportunities counted, and does every adjustment for a promotion cite a past result?", reviewer: "growth-lead" },
  ],
});
