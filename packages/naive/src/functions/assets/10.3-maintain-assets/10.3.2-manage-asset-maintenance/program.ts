// assets 10.3.2 "Manage asset maintenance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_3_2 } from "./element.ts";
import { askForAFix } from "./10.3.2.7-monitor-maintenance-performance-against-targets-contracts/ask-for-a-fix.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../handles.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

export const program = process(e10_3_2, {
  title: "Manage asset maintenance",
  activities: {
    "10.3.2.1": activity({
      title: "Schedule maintenance work",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.2": activity({
      title: "Obtain required resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.3": activity({
      title: "Undertake quality control",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.4": activity({
      title: "Update work and asset records",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.5": activity({
      title: "Manage maintenance work safety",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.6": activity({
      title: "Define maintenance performance targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.7": askForAFix,
  },
  triggers: [{ kind: "request" }, changed(MaintenancePlan, ["targets"]), changed(Metric, ["target"]), changed(MetricReading, ["value"]), changed(WorkOrder, ["failure"]), changed(Contract, ["terms"])],
  requires: { meetings: [E10_1_1] },
  writes: [FixedAsset, DecisionRecord],
});
