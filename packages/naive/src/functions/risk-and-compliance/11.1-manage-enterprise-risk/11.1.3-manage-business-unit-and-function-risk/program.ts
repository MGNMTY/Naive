// risk-and-compliance 11.1.3 "Manage business unit and function risk". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { Effect } from "effect";
import { e11_1_3 } from "./element.ts";
import { askWhenASignTurns } from "./11.1.3.5-monitor-risks/what-it-writes.ts";
import { eachRequestNames } from "../each-request-names-its-records.ts";
import { create, placeOf, ownRaised } from "../../../../engine/program/acts.ts";
import { activity, has, process, reaches, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E11_1_3_5 } from "../../handles.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

export const program = process(e11_1_3, {
  title: "Manage business unit and function risk",
  activities: {
    "11.1.3.1": activity({
      title: "Identify risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.3.2": activity({
      title: "Assess risks using enterprise risk framework policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.3.3": activity({
      title: "Develop mitigation plans for risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "11.1.3.3.1": task.hole("Assess adequacy of insurance coverage", "not written yet"),
      },
    }),
    "11.1.3.4": activity({
      title: "Implement mitigation plans for risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.3.5": activity({
      title: "Monitor risks",
      entry: has(placeOf(Risk)),
      exit: eachRequestNames(E11_1_3_5, Risk, Risk, MetricReading),
      tasks: {
        "11.1.3.5.N1": task.code.compute({
          title: "Ask for a risk to be assessed again when a sign of it reaches its breach level",
          act: create(Request, "id", { ids: ["wants-risk-"] }), reads: [], mayRead: [Risk, Metric, MetricReading, ownRaised(Request)],
          compute: (f) => Effect.map(askWhenASignTurns.work(f), (o) => o.records),
        }),
      },
    }),
    "11.1.3.6": activity({
      title: "Analyze risk activities and update plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.3.7": activity({
      title: "Report on risk activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [reaches(MetricReading, "created", {}), { kind: "request" }],
});
