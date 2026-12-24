// supply-chain 4.1.3 "Create materials plan". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_3 } from "../../pcf/p4-1-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_1_3, {
  title: "Create materials plan",
  activities: {
    "4.1.3.1": activity({
      title: "Create unconstrained plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.3.2": activity({
      title: "Collaborate with supplier and contract manufacturers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.3.3": activity({
      title: "Identify critical materials and supplier capacity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.3.4": activity({
      title: "Monitor material specifications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.3.5": activity({
      title: "Generate constrained plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.3.6": activity({
      title: "Define production balance and control",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, Supplier],
});
