// supply-chain 4.2.3 "Select suppliers and develop/maintain contracts". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_2_3 } from "../../pcf/p4-2-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_2_3, {
  title: "Select suppliers and develop/maintain contracts",
  activities: {
    "4.2.3.1": activity({
      title: "Select suppliers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.3.2": activity({
      title: "Certify and validate suppliers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.3.3": activity({
      title: "Negotiate and establish contracts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.3.4": activity({
      title: "Manage contracts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, Supplier],
});
