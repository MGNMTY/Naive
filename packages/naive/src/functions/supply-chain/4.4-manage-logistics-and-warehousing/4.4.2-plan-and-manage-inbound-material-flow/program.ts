// supply-chain 4.4.2 "Plan and manage inbound material flow". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_4_2 } from "../../pcf/p4-4-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_4_2, {
  title: "Plan and manage inbound material flow",
  activities: {
    "4.4.2.1": activity({
      title: "Plan inbound material receipts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.2.2": activity({
      title: "Manage inbound material flow",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.2.3": activity({
      title: "Monitor inbound delivery performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.2.4": activity({
      title: "Manage flow of returned products",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.2.5": activity({
      title: "Manage disposition of returned products",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "4.4.2.5.1": task.hole("Determine quality of controlled part", "not written yet"),
        "4.4.2.5.2": task.hole("Perform salvage activities", "not written yet"),
        "4.4.2.5.3": task.hole("Manage repair/refurbishment", "not written yet"),
        "4.4.2.5.4": task.hole("Return to finished goods inventory", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, PurchaseOrder, Supplier],
});
