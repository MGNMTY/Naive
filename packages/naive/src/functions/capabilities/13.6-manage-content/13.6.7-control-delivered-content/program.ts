// capabilities 13.6.7 "Control delivered content". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_6_7 } from "../../pcf/p13-6-7.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e13_6_7, {
  title: "Control delivered content",
  activities: {
    "13.6.7.1": activity({
      title: "Evaluate content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.7.2": activity({
      title: "Archive content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.7.3": activity({
      title: "Delete content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [DecisionRecord, Handoff],
});
