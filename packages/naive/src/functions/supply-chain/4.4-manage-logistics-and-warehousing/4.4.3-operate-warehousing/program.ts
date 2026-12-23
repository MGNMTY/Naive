// supply-chain 4.4.3 "Operate warehousing". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_4_3 } from "../../pcf/p4-4-3.ts";
import { CODE_STEPS } from "../../../../engine/element-code/supply-chain.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_4_3, {
  title: "Operate warehousing",
  activities: {
    "4.4.3.1": activity({
      title: "Manage and track inventory deployment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.3.2": activity({
      title: "Receive, inspect, and store inbound deliveries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.3.3": activity({
      title: "Track product availability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.3.4": activity({
      title: "Pick, pack, and ship product for delivery",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.3.5": activity({
      title: "Track inventory accuracy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.3.6": activity({
      title: "Track third-party logistics storage and shipping performance",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "supply-chain/4-4-3-operate-warehousing", "track-third-party-logistics-storage-and-shipping-performance", "test"))],
      tasks: {},
    }),
    "4.4.3.7": activity({
      title: "Manage physical finished goods inventory",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.3.8": activity({
      title: "Manage warehouse transfers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, PurchaseOrder, Supplier],
});
