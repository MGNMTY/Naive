// supply-chain 4.4.4 "Operate outbound transportation". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_4_4 } from "../../pcf/p4-4-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_4_4, {
  title: "Operate outbound transportation",
  activities: {
    "4.4.4.1": activity({
      title: "Plan, transport, and deliver outbound product",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.4.2": activity({
      title: "Track carrier delivery performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.4.3": activity({
      title: "Manage transportation fleet",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.4.4": activity({
      title: "Process and audit carrier invoices and documents",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, Supplier],
});
