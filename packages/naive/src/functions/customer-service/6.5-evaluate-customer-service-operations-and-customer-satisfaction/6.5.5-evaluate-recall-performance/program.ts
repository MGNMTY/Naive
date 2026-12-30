// customer-service 6.5.5 "Evaluate recall performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_5 } from "./element.ts";
import { activity, allOf, changed, process } from "../../../../engine/program/program.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { keeps, raises } from "../../activity-tasks.ts";
import { opensOn, settled } from "../monthly-measures.ts";
import { recallGone, recallReadings, REMEDIED, recallReviews } from "./ended-recalls.ts";

// Process 6.5.5 has no activity under it in APQC, so its one activity is numbered N1. A request still says that 6.5.5
// raised it, so the tasks are made for 6.5.5 and then put under N1.
const tasks = {
  ...keeps("6.5.5", { measure: REMEDIED, title: "Read how many units of a recall that is over were put right", reads: [Recall], mayRead: [Metric], due: recallReadings }),
  ...raises("6.5.5", { title: "Ask for the review of a recall that is over", reads: [Recall], due: recallReviews, first: 2, gone: recallGone }),
};

export const program = process(e6_5_5, {
  title: "Evaluate recall performance",
  activities: {
    "6.5.5.N1": activity({
      title: "Evaluate recall performance",
      entry: opensOn({ needs: [Recall], left: { type: Request, gone: recallGone } }),
      exit: allOf(
        settled("each recall that is over is read", MetricReading, [Recall, Metric], recallReadings, "no recall that is over can be read, or its measure is not in use"),
        settled("each recall that is over has its review asked for", Request, [Recall], recallReviews, "no recall that is over waits for its review"),
      ),
      tasks: Object.fromEntries(Object.entries(tasks).map(([id, t]) => [id.replace("6.5.5.", "6.5.5.N1."), t])),
    }),
  },
  triggers: [{ kind: "request" }, changed(Recall, ["hazard", "remedied", "review", "status", "units"]), changed(Metric, ["status"], { ids: [REMEDIED] })],
});
