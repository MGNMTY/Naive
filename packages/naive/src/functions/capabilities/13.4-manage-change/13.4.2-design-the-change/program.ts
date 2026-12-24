// capabilities 13.4.2 "Design the change". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_4_2 } from "../../pcf/p13-4-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_4_2, {
  title: "Design the change",
  activities: {
    "13.4.2.1": activity({
      title: "Assess connection to other initiatives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.2.2": activity({
      title: "Develop change management plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.2.3": activity({
      title: "Develop training plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.2.4": activity({
      title: "Develop communication plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.2.5": activity({
      title: "Assign change champion(s)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.2.6": activity({
      title: "Develop rewards/incentives plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.2.7": activity({
      title: "Establish change adoption measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.2.8": activity({
      title: "Establish/Clarify new roles",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.2.9": activity({
      title: "Identify budget/roles",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
