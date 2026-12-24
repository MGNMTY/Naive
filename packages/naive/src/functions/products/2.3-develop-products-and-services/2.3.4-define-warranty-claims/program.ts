// products 2.3.4 "Define warranty claims". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_3_4 } from "../../pcf/p2-3-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Product } from "../../../../records/types/product.record.ts";

export const program = process(e2_3_4, {
  title: "Define warranty claims",
  activities: {
    "2.3.4.1": activity({
      title: "Determine and document warranty policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.4.2": activity({
      title: "Create and manage warranty rules/claim codes for products",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.4.3": activity({
      title: "Agree on warranty responsibilities with suppliers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.4.4": activity({
      title: "Define warranty related offerings for customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.4.5": activity({
      title: "Communicate warranty policies and offerings",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff, Product],
});
