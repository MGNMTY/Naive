// risk-and-compliance 11.2.2 "Manage regulatory compliance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_2_2 } from "./element.ts";
import { complianceReportsRule } from "./11.2.2.8-compile-and-communicate-internal-and-regulatory-compliance-reports/report-is-owed.ts";
import { CONTROLS_WORKING, DUTIES_MET, readTheComplianceScorecard } from "./11.2.2.7-compile-and-communicate-compliance-scorecard-s/what-it-writes.ts";
import { Effect } from "effect";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { activity, asWhen, both, every, has, process, task, unchecked, unwritten, type Check, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { E11_1_1 } from "../../handles.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";

const DUTIES = placeOf(Obligation), TESTS = placeOf(ControlTest), METRICS = placeOf(Metric), READINGS = placeOf(MetricReading);

/** The scorecard is owed once there is a duty or a control test to count. Either one is enough. */
const somethingToCount: Guard = {
  says: `${DUTIES} or ${TESTS} exist`,
  reads: [DUTIES, TESTS],
  holds: (f) => has(DUTIES).holds(f) || has(TESTS).holds(f),
};

/** Each reading the scorecard wrote today is a share of something counted. A metric nobody made active lowers the grade, because its figure is still owed. */
const scorecardIsRead: Check = {
  says: "each reading the scorecard wrote today is a share from 0 to 100 percent of at least one thing counted",
  reads: [READINGS, METRICS],
  check: (f) => {
    const metrics = [DUTIES_MET, CONTROLS_WORKING], today = metrics.map((id) => `${id}-${f.today}`);
    const isShare = ({ value, count }: Rec["value"]): boolean => typeof value === "number" && value >= 0 && value <= 100 && typeof count === "number" && count >= 1;
    const v = every(READINGS, "a share of something counted when the scorecard wrote it today", (r) => !today.includes(r.id) || isShare(r.value) ? null : "it is not a share of anything counted", 0).check(f);
    const waiting = metrics.filter((id) => !f.records.get(METRICS)?.some((m) => m.id === id && m.value["status"] === "active"));
    return v.ok && waiting.length ? { ...v, lowers: `no active metric is defined for ${waiting.join(" or ")}, so it has no reading` } : v;
  },
};

export const program = process(e11_2_2, {
  title: "Manage regulatory compliance",
  activities: {
    "11.2.2.1": activity({
      title: "Develop regulatory compliance procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.2": activity({
      title: "Identify applicable regulatory requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.3": activity({
      title: "Monitor the regulatory environment for changing or emerging regulations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.4": activity({
      title: "Assess current compliance position and identify weaknesses or shortfalls therein",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.5": activity({
      title: "Implement missing or stronger regulatory compliance controls and policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.6": activity({
      title: "Monitor and test regulatory compliance position and existing controls",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.7": activity({
      title: "Compile and communicate compliance scorecard(s)",
      entry: both(somethingToCount, has(placeOf(Metric))),
      exit: scorecardIsRead,
      tasks: {
        "11.2.2.7.N1": task.code.compute({
          title: "Read the share of legal duties met and of controls that work", act: create(MetricReading),
          reads: [Metric], mayRead: [Obligation, Control, ControlTest, MetricReading],
          compute: (f) => readTheComplianceScorecard.work(f).pipe(Effect.map((o) => o.records)),
        }),
      },
    }),
    "11.2.2.8": activity({
      title: "Compile and communicate internal and regulatory compliance reports",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(complianceReportsRule)],
      tasks: {},
    }),
    "11.2.2.9": activity({
      title: "Maintain relationships with regulators as appropriate",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }],
  requires: { meetings: [E11_1_1] },
});
