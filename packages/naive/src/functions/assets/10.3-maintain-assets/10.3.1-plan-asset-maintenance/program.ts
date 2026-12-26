// assets 10.3.1 "Plan asset maintenance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_3_1 } from "./element.ts";
import { sayWhatTheForecastAssumes } from "./10.3.1.2-analyze-assets-and-predict-maintenance-requirements/say-what-the-forecast-assumes.ts";
import { specifyMaintenancePoliciesRule } from "./10.3.1.3-specify-maintenance-policies/needs-servicing.ts";
import { activity, asWhen, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

export const program = process(e10_3_1, {
  title: "Plan asset maintenance",
  activities: {
    "10.3.1.1": activity({
      title: "Develop maintenance strategies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.1.2": sayWhatTheForecastAssumes,
    "10.3.1.3": activity({
      title: "Specify maintenance policies",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(specifyMaintenancePoliciesRule)],
      tasks: {},
    }),
    "10.3.1.4": activity({
      title: "Integrate preventive maintenance into operations schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.1.5": activity({
      title: "Identify work management tasks & priorities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.1.6": activity({
      title: "Conduct resource planning",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.1.7": activity({
      title: "Create work plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(MaintenancePlan, ["approach", "period"]), changed(FixedAsset, ["useful_life_months", "acquired", "status"]), changed(WorkOrder, ["failure", "performed"])],
  requires: { meetings: [E10_1_1] },
  writes: [FixedAsset, DecisionRecord],
});
