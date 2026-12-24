// capabilities 13.3.1 "Establish quality requirements". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_3_1 } from "../../pcf/p13-3-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_3_1, {
  title: "Establish quality requirements",
  activities: {
    "13.3.1.1": activity({
      title: "Define critical-to-quality characteristics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.1.2": activity({
      title: "Define preventive quality activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.1.3": activity({
      title: "Develop quality controls",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.3.1.3.1": task.hole("Define process steps for controls (or integration points)", "not written yet"),
        "13.3.1.3.2": task.hole("Define sampling plan", "not written yet"),
        "13.3.1.3.3": task.hole("Identify measurement methods", "not written yet"),
        "13.3.1.3.4": task.hole("Define required competencies", "not written yet"),
      },
    }),
    "13.3.1.4": activity({
      title: "Prove capability to assess compliance with requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.1.5": activity({
      title: "Finalize quality plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
