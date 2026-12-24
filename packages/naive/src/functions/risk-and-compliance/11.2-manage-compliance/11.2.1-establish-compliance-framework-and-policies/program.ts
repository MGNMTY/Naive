// risk-and-compliance 11.2.1 "Establish compliance framework and policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_2_1 } from "../../pcf/p11-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E11_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";

export const program = process(e11_2_1, {
  title: "Establish compliance framework and policies",
  activities: {
    "11.2.1.1": activity({
      title: "Develop enterprise compliance policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.1.2": activity({
      title: "Implement enterprise compliance activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.1.3": activity({
      title: "Manage internal audits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.1.4": activity({
      title: "Maintain controls-related technologies and tools",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E11_1_1] },
  writes: [DecisionRecord, Obligation, Handoff],
});
