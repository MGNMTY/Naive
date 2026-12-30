// customer-service 6.2.3 "Manage customer complaints". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_2_3 } from "./element.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { keeps } from "../../activity-tasks.ts";
import { eachStands, whenDue } from "../when-due.ts";
import { analyzeComplaints } from "./6.2.3.5-analyze-customer-complaints-and-response-redressal/analyze-complaints.ts";
import { complaintsUpheld } from "./6.2.3.5-analyze-customer-complaints-and-response-redressal/complaints-upheld.ts";

export const program = process(e6_2_3, {
  title: "Manage customer complaints",
  activities: {
    "6.2.3.1": activity({
      title: "Receive customer complaints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.3.2": activity({
      title: "Route customer complaints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.3.3": activity({
      title: "Resolve customer complaints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.3.4": activity({
      title: "Respond to customer complaints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.3.5": activity({
      title: "Analyze customer complaints and response/redressal",
      entry: whenDue("the measure is in use and a complaint of last month has a finding", [SupportCase, Metric], complaintsUpheld),
      exit: eachStands("the reading of last month stands for each reason", MetricReading, [SupportCase, Metric], complaintsUpheld),
      tasks: {
        "6.2.3.5.N1": task.code.rule("analyze complaints", analyzeComplaints),
        ...keeps("6.2.3.5", { measure: "complaints-upheld", title: "Read how many complaints were upheld", reads: [SupportCase, Metric], due: complaintsUpheld, first: 2 }),
      },
    }),
  },
  // A month ends whether or not a record changed, and its reading is due then.
  triggers: [{ kind: "schedule", every: "monthly" }, { kind: "request" }, changed(SupportCase, ["kind", "opened", "reason", "complaint"]), changed(Metric, ["status"], { ids: ["complaints-upheld"] })],
});
