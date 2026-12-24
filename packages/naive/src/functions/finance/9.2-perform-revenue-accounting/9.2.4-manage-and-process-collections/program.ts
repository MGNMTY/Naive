// finance 9.2.4 "Manage and process collections". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_2_4 } from "../../pcf/p9-2-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_2_4, {
  title: "Manage and process collections",
  activities: {
    "9.2.4.1": activity({
      title: "Establish policies for delinquent accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.4.2": activity({
      title: "Analyze delinquent account balances",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.4.3": activity({
      title: "Correspond/Negotiate with delinquent accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.4.4": activity({
      title: "Discuss account resolution with internal parties",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.4.5": activity({
      title: "Process adjustments/write off balances",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.4.6": activity({
      title: "Perform recovery workout",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.4.7": activity({
      title: "Manage default accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
