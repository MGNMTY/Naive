// finance 9.1.5 "Evaluate and manage financial performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_1_5 } from "./element.ts";
import { customerProfit } from "./9.1.5.1-assess-customer-and-product-profitability/customer-profit.ts";
import { newProductCase } from "./9.1.5.2-evaluate-new-products/new-product-case.ts";
import { lifeCycleCost } from "./9.1.5.3-perform-life-cycle-costing/life-cycle-cost.ts";
import { productMix } from "./9.1.5.4-optimize-customer-and-product-mix/product-mix.ts";
import { newCustomerResults } from "./9.1.5.5-track-performance-of-new-customer-and-product-strategies/new-customer-results.ts";
import { workMeasures } from "./9.1.5.6-prepare-activity-based-performance-measures/work-measures.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";


export const program = process(e9_1_5, {
  title: "Evaluate and manage financial performance",
  activities: {
    "9.1.5.1": activity({
      title: "Assess customer and product profitability",
      ...customerProfit,
      tasks: {},
    }),
    "9.1.5.2": activity({
      title: "Evaluate new products",
      ...newProductCase,
      tasks: {},
    }),
    "9.1.5.3": activity({
      title: "Perform life cycle costing",
      ...lifeCycleCost,
      tasks: {},
    }),
    "9.1.5.4": activity({
      title: "Optimize customer and product mix",
      ...productMix,
    }),
    "9.1.5.5": activity({
      title: "Track performance of new-customer and product strategies",
      ...newCustomerResults,
      tasks: {},
    }),
    "9.1.5.6": activity({
      title: "Prepare activity-based performance measures",
      ...workMeasures,
      tasks: {},
    }),
    "9.1.5.7": activity({
      title: "Manage continuous cost improvement",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // A schedule and no record trigger: 9.1.5.4 asks for a change with a request, which Strategy 1.1.4 reads before it sets the
  // goals this process reads, so the two would start each other without end. Within a week a correction is in the figures.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
});
