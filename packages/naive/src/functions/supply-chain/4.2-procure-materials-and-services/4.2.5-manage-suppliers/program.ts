// supply-chain 4.2.5 "Manage suppliers". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_2_5 } from "../../pcf/p4-2-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_2_5, {
  title: "Manage suppliers",
  activities: {
    "4.2.5.1": activity({
      title: "Monitor/Manage supplier information",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.5.2": activity({
      title: "Prepare/Analyze procurement and supplier performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.5.3": activity({
      title: "Support inventory and production processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.5.4": activity({
      title: "Monitor quality of product delivered",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "monthly" }, { kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, PurchaseOrder, Supplier],
});
