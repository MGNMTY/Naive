// products 2.1.1 "Manage product and service portfolio". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_1_1 } from "../../pcf/p2-1-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../../strategy/pcf/handles.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

export const program = process(e2_1_1, {
  title: "Manage product and service portfolio",
  activities: {
    "2.1.1.1": activity({
      title: "Evaluate performance of existing products/services against market opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "2.1.1.1.N1": task.hole("Learn the venture's products", "intake carried from products/intake; tasks not written yet"),
      },
    }),
    "2.1.1.2": activity({
      title: "Confirm alignment of product/service concepts with business strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.1.3": activity({
      title: "Prioritize and select new product/service concepts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.1.4": activity({
      title: "Plan and develop cost and quality targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.1.5": activity({
      title: "Specify development timing targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.1.6": activity({
      title: "Plan for product/service offering modifications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  requires: { meetings: [E1_1_1], records: [Goal, Icp, ValidationProblem] },
  writes: [DecisionRecord, Handoff, Product, Bug],
});
