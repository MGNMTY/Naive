// capabilities 13.6.6 "Deliver approved content". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_6_6 } from "../../pcf/p13-6-6.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_6_6, {
  title: "Deliver approved content",
  activities: {
    "13.6.6.1": activity({
      title: "Assess and approve content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.6.2": activity({
      title: "Publish approved content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.6.3": activity({
      title: "Store approved content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
