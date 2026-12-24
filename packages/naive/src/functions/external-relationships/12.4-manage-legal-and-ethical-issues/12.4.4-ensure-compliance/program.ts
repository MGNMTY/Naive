// external-relationships 12.4.4 "Ensure compliance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_4_4 } from "../../pcf/p12-4-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e12_4_4, {
  title: "Ensure compliance",
  activities: {
    "12.4.4.1": activity({
      title: "Plan and initiate compliance program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.4.4.2": activity({
      title: "Execute compliance program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, Handoff],
});
