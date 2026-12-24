// finance 9.7.1 "Manage treasury policies and procedures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_1 } from "../../pcf/p9-7-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_7_1, {
  title: "Manage treasury policies and procedures",
  activities: {
    "9.7.1.1": activity({
      title: "Establish scope and governance of treasury operations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.2": activity({
      title: "Establish and publish treasury policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.3": activity({
      title: "Develop treasury procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.4": activity({
      title: "Monitor treasury procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.5": activity({
      title: "Audit treasury procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.6": activity({
      title: "Revise treasury procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.7": activity({
      title: "Develop and confirm internal controls for treasury",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.8": activity({
      title: "Define treasury security requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
