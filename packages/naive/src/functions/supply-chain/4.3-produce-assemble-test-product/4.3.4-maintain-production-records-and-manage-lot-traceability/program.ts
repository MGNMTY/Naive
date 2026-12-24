// supply-chain 4.3.4 "Maintain production records and manage lot traceability". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_3_4 } from "../../pcf/p4-3-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";

export const program = process(e4_3_4, {
  title: "Maintain production records and manage lot traceability",
  activities: {
    "4.3.4.1": activity({
      title: "Determine lot numbering system",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.4.2": activity({
      title: "Determine lot use",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, PurchaseOrder],
});
