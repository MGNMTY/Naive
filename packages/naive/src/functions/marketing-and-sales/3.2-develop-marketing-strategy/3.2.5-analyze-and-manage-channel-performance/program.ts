// marketing-and-sales 3.2.5 "Analyze and manage channel performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_2_5 } from "../../pcf/p3-2-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e3_2_5, {
  title: "Analyze and manage channel performance",
  activities: {
    "3.2.5.1": activity({
      title: "Establish channel-specific measures and targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.5.2": activity({
      title: "Monitor and report performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.5.3": activity({
      title: "Monitor and report events influencing factors",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.5.4": activity({
      title: "Analyze channel performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.5.5": activity({
      title: "Develop plan for channel improvements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff],
});
