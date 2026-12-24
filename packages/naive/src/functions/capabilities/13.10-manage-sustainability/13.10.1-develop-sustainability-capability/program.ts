// capabilities 13.10.1 "Develop sustainability capability". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_10_1 } from "../../pcf/p13-10-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_10_1, {
  title: "Develop sustainability capability",
  activities: {
    "13.10.1.1": activity({
      title: "Identify sustainability requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.10.1.1.1": task.hole("Define sustainability disclosure requirements", "not written yet"),
        "13.10.1.1.2": task.hole("Define sustainability governance requirements", "not written yet"),
        "13.10.1.1.3": task.hole("Define sustainability functional and performance requirements", "not written yet"),
      },
    }),
    "13.10.1.2": activity({
      title: "Establish sustainability goals/objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.10.1.3": activity({
      title: "Create sustainability policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.10.1.4": activity({
      title: "Define sustainability measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.10.1.5": activity({
      title: "Create sustainability plan(s)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
