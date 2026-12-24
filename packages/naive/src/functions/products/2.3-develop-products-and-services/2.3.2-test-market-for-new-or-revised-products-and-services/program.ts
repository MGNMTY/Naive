// products 2.3.2 "Test market for new or revised products and services". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_3_2 } from "../../pcf/p2-3-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Product } from "../../../../records/types/product.record.ts";

export const program = process(e2_3_2, {
  title: "Test market for new or revised products and services",
  activities: {
    "2.3.2.1": activity({
      title: "Prepare detailed market study",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.2.2": activity({
      title: "Conduct customer tests and interviews",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.2.3": activity({
      title: "Finalize product/service characteristics and business cases",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.2.4": activity({
      title: "Finalize technical requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff, Product],
});
