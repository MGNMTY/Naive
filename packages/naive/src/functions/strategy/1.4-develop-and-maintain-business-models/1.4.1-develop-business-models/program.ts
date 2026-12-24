// strategy 1.4.1 "Develop business models". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_4_1 } from "../../pcf/p1-4-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

export const program = process(e1_4_1, {
  title: "Develop business models",
  activities: {
    "1.4.1.1": activity({
      title: "Assemble business model information",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.4.1.2": activity({
      title: "Secure appropriate approvals",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.4.1.3": activity({
      title: "Identify integration points with existing models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.4.1.4": activity({
      title: "Adopt the business model",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1], records: [Icp, ValidationProblem] },
  writes: [DecisionRecord, Handoff],
});
