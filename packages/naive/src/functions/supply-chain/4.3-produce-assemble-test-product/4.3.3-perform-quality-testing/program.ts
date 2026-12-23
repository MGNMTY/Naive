// supply-chain 4.3.3 "Perform quality testing". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_3_3 } from "../../pcf/p4-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";

export const program = process(e4_3_3, {
  title: "Perform quality testing",
  activities: {
    "4.3.3.1": activity({
      title: "Calibrate test equipment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.2": activity({
      title: "Perform testing using the standard testing procedure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.3": activity({
      title: "Manage quality samples",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.4": activity({
      title: "Record test results",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.5": activity({
      title: "Track and analyze non-conformance trends",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.6": activity({
      title: "Perform root cause analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, PurchaseOrder],
});
