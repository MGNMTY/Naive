// capabilities 13.5.3 "Design and implement KM capabilities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_5_3 } from "../../pcf/p13-5-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_5_3, {
  title: "Design and implement KM capabilities",
  activities: {
    "13.5.3.1": activity({
      title: "Develop new KM approaches",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.3.2": activity({
      title: "Design resource model for KM approaches",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.3.3": activity({
      title: "Implement new KM approaches",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.3.4": activity({
      title: "Leverage and enhance IT for KM approaches",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.3.5": activity({
      title: "Develop measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
