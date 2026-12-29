// capabilities 13.7.3 "Evaluate performance". packages/naive/importers/generate-programs.ts wrote its skeleton from the
// element tree (B15, EE-340); its activities are written here by pull request.
//
// 13.7.3.5 to 13.7.3.8 do what ./writes.ts says of them, each in a file of its own beside this one. The other four are
// not written yet.

import { identifyTrends } from "./13.7.3.5.ts";
import { analyzePerformance } from "./13.7.3.6.ts";
import { prepareReports } from "./13.7.3.7.ts";
import { planImprovement } from "./13.7.3.8.ts";
import { e13_7_3 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";

export const program = process(e13_7_3, {
  title: "Evaluate performance",
  activities: {
    "13.7.3.1": activity({
      title: "Establish performance indicators (measures)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.2": activity({
      title: "Establish monitoring frequency",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.3": activity({
      title: "Collect performance data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.4": activity({
      title: "Calculate performance measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.5": identifyTrends,
    "13.7.3.6": analyzePerformance,
    "13.7.3.7": prepareReports,
    "13.7.3.8": planImprovement,
  },
  triggers: [
    { kind: "request" },
    changed(MetricReading, ["value"]),
  ],
});
