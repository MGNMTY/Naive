// supply-chain 4.1.7 "Review distribution planning policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_7 } from "../../pcf/p4-1-7.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_1_7, {
  title: "Review distribution planning policies",
  activities: {
    "4.1.7.1": activity({
      title: "Review distribution network",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.7.2": activity({
      title: "Establish sourcing relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.7.3": activity({
      title: "Establish dynamic deployment policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, Supplier],
});
