// supply-chain 4.3.1 "Schedule production". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_3_1 } from "./element.ts";
import { askForPreventiveMaintenanceRule, planForPreventiveMaintenanceRule } from "./4.3.1.5-plan-for-preventive-maintenance/plan-for-preventive-maintenance.ts";
import { askForRepairRule, requestUnplannedMaintenanceRule } from "./4.3.1.6-request-unplanned-maintenance/request-unplanned-maintenance.ts";
import { requestUnplannedMaintenanceCheckCitationsRule } from "./build-equipment-failed.ts";
import { create } from "../../../../engine/program/acts.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { raises } from "../../raise.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

export const program = process(e4_3_1, {
  title: "Schedule production",
  activities: {
    "4.3.1.1": activity({
      title: "Model and simulate plant",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.1.2": activity({
      title: "Generate line level plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.1.3": activity({
      title: "Generate detailed schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.1.4": activity({
      title: "Schedule production orders and create lots",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.1.5": activity({
      title: "Plan for preventive maintenance",
      ...raises("4.3.1.5", "Ask for the maintenance plan, or for the next service of each machine", create(Request, "id", { ids: ["wants-maintenance-plan--maintenance-plan--", "wants-work-order--fixed-asset--"] }), [FixedAsset, MaintenancePlan, WorkOrder], askForPreventiveMaintenanceRule),
    }),
    "4.3.1.6": activity({
      title: "Request unplanned maintenance",
      ...raises("4.3.1.6", "Ask for the repair of each machine that is out of use", create(Request, "id", { ids: ["wants-work-order--fixed-asset--"] }), [FixedAsset, WorkOrder], askForRepairRule),
    }),
    "4.3.1.7": activity({
      title: "Release production orders and create lots",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // These read the asset files on disk. A business kept in Postgres has none, so as a `when` they would close 4.3.1.5 and 4.3.1.6 unasked.
  unplaced: [planForPreventiveMaintenanceRule, requestUnplannedMaintenanceRule, requestUnplannedMaintenanceCheckCitationsRule],
  triggers: [{ kind: "request" }],
});
