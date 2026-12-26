// assets 10.4.1 "Develop exit strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_1 } from "./element.ts";
import { askWhatHappensToIt } from "./10.4.1.2-perform-cost-vs-benefit-analysis-for-replacement/ask-what-happens-to-it.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

export const program = process(e10_4_1, {
  title: "Develop exit strategy",
  activities: {
    "10.4.1.1": activity({
      title: "Monitor useful life of assets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.1.2": askWhatHappensToIt,
  },
  triggers: [{ kind: "request" }, changed(FixedAsset, ["useful_life_months", "status"]), changed(WorkOrder, ["cost", "performed"]), changed(MaintenancePlan, ["capital_lines"]), changed(DecisionRecord, ["answer"])],
  requires: { meetings: [E10_1_1] },
});
