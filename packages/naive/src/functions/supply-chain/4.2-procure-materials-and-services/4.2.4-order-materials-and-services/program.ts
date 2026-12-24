// supply-chain 4.2.4 "Order materials and services". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_2_4 } from "../../pcf/p4-2-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_2_4, {
  title: "Order materials and services",
  activities: {
    "4.2.4.1": activity({
      title: "Process/Review requisitions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.4.2": activity({
      title: "Approve requisitions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.4.3": activity({
      title: "Solicit supplier quotes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.4.4": activity({
      title: "Create/Distribute purchase orders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.4.5": activity({
      title: "Expedite orders and satisfy inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.4.6": activity({
      title: "Reconcile purchase orders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.4.7": activity({
      title: "Research/Resolve order exceptions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, PurchaseOrder, Supplier],
});
