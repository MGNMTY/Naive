// capabilities 13.5.4 "Evolve and sustain KM capabilities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_5_4 } from "../../pcf/p13-5-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_5_4, {
  title: "Evolve and sustain KM capabilities",
  activities: {
    "13.5.4.1": activity({
      title: "Enhance/Modify existing KM approaches",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.4.2": activity({
      title: "Sustain awareness and engagement",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.4.3": activity({
      title: "Expand KM infrastructure to meet demand",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
