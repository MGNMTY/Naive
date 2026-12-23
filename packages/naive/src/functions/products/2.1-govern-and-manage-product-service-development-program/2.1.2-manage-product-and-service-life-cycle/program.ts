// products 2.1.2 "Manage product and service life cycle". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_1_2 } from "../../pcf/p2-1-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Product } from "../../../../records/types/product.record.ts";

export const program = process(e2_1_2, {
  title: "Manage product and service life cycle",
  activities: {
    "2.1.2.1": activity({
      title: "Develop plan for new product/service development and introduction/launch",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.2.2": activity({
      title: "Introduce new products/services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.2.3": activity({
      title: "Retire outdated products/services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.2.4": activity({
      title: "Identify and refine performance indicators",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.2.5": activity({
      title: "Conduct post launch review",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "2.1.2.5.1": task.hole("Carry out post launch analytics to test the acceptability in the market", "not written yet"),
        "2.1.2.5.2": task.hole("Review market performance", "not written yet"),
        "2.1.2.5.3": task.hole("Review effectiveness of supply chain and distribution network", "not written yet"),
        "2.1.2.5.4": task.hole("Apply data and analytics to review supply chain methodologies", "not written yet"),
        "2.1.2.5.5": task.hole("Review quality and performance of the product/service", "not written yet"),
        "2.1.2.5.6": task.hole("Conduct financial review", "not written yet"),
        "2.1.2.5.7": task.hole("Conduct new product development process assessment", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }],
  requires: { meetings: [E2_1_1], records: [Product] },
  writes: [DecisionRecord, Handoff, Product, Bug],
});
