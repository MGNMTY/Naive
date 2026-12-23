// finance 9.2.1 "Process customer credit". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_2_1 } from "../../pcf/p9-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_2_1, {
  title: "Process customer credit",
  activities: {
    "9.2.1.1": activity({
      title: "Establish credit policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.1.2": activity({
      title: "Analyze/Approve new account applications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.1.3": activity({
      title: "Analyze credit scoring history",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.1.4": activity({
      title: "Forecast credit scoring requirement",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.1.5": activity({
      title: "Review existing accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.1.6": activity({
      title: "Produce credit/collection reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.1.7": activity({
      title: "Reinstate or suspend accounts based on credit policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
