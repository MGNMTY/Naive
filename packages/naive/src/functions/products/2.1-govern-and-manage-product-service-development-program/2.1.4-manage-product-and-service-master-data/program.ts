// products 2.1.4 "Manage product and service master data". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_1_4 } from "../../pcf/p2-1-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Product } from "../../../../records/types/product.record.ts";

export const program = process(e2_1_4, {
  title: "Manage product and service master data",
  activities: {
    "2.1.4.1": activity({
      title: "Manage materials master lists",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.4.2": activity({
      title: "Manage bills of material",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.4.3": activity({
      title: "Manage routings",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.4.4": activity({
      title: "Manage specifications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.4.5": activity({
      title: "Manage drawings",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.4.6": activity({
      title: "Manage product/material classification",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.4.7": activity({
      title: "Develop and maintain quality/inspection documents",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.4.8": activity({
      title: "Maintain process specification data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.4.9": activity({
      title: "Manage traceability data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.4.10": activity({
      title: "Review and approve data access requests",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff, Product],
});
