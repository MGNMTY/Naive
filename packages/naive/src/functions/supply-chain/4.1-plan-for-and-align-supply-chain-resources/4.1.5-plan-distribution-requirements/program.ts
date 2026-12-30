// supply-chain 4.1.5 "Plan distribution requirements". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_5 } from "./element.ts";
import { manageCollaborativeReplenishmentPlanningRule } from "./4.1.5.6-manage-collaborative-replenishment-planning/manage-collaborative-replenishment-planning.ts";
import { determineProductStorageFacilityRequirementsRule } from "./4.1.5.3-determine-product-storage-facility-requirements/determine-product-storage-facility-requirements.ts";
import { raises } from "../../raise.ts";
import { create } from "../../../../engine/program/acts.ts";
import { activity, asWhen, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e4_1_5, {
  title: "Plan distribution requirements",
  activities: {
    "4.1.5.1": activity({
      title: "Maintain master data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.5.2": activity({
      title: "Determine finished goods inventory requirements at destination",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.5.3": activity({
      title: "Determine product storage facility requirements",
      ...raises("4.1.5.3", "Ask for the room each place needs", create(Request, "id", { ids: ["wants-lease--procurement-plan--"] }), [ProcurementPlan, InventoryItem], determineProductStorageFacilityRequirementsRule),
    }),
    "4.1.5.4": activity({
      title: "Calculate requirements at destination",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.5.5": activity({
      title: "Calculate consolidation at source",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.5.6": activity({
      title: "Manage collaborative replenishment planning",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(manageCollaborativeReplenishmentPlanningRule)],
      tasks: {},
    }),
    "4.1.5.7": activity({
      title: "Calculate and optimize destination dispatch plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.5.8": activity({
      title: "Manage dispatch plan attainment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.5.9": activity({
      title: "Calculate and optimize destination load plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.5.10": activity({
      title: "Manage partner load plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.5.11": activity({
      title: "Manage cost of supply",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.5.12": activity({
      title: "Manage capacity utilization",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
});
