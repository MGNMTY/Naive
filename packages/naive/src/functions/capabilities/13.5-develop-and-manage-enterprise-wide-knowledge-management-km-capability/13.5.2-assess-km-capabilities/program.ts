// capabilities 13.5.2 "Assess KM capabilities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_5_2 } from "../../pcf/p13-5-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e13_5_2, {
  title: "Assess KM capabilities",
  activities: {
    "13.5.2.1": activity({
      title: "Assess maturity of existing KM initiatives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.2.2": activity({
      title: "Evaluate existing KM approaches",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.2.3": activity({
      title: "Identify gaps and needs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [DecisionRecord, Handoff],
});
