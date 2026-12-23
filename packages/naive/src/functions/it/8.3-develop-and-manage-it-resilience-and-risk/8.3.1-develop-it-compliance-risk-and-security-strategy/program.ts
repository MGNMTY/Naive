// it 8.3.1 "Develop IT compliance, risk, and security strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_1 } from "../../pcf/p8-3-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_3_1, {
  title: "Develop IT compliance, risk, and security strategy",
  activities: {
    "8.3.1.1": activity({
      title: "Determine and evaluate IT regulatory and audit requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.1.2": activity({
      title: "Understand business unit risk tolerance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.1.3": activity({
      title: "Establish IT risk tolerance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.1.4": activity({
      title: "Establish risk ownership",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.1.5": activity({
      title: "Establish and maintain risk management roles",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.1.6": activity({
      title: "Establish compliance objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.1.7": activity({
      title: "Identify systems to support compliance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.1.8": activity({
      title: "Identify and evaluate IT risk",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.1.9": activity({
      title: "Evaluate IT-related risks resiliency",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.1.10": activity({
      title: "Create IT risk mitigation strategies and approaches",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "8.3.1.10.1": task.hole("Align IT risk management with cybersecurity frameworks", "not written yet"),
        "8.3.1.10.2": task.hole("Integrate IT and OT risk management strategies", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
