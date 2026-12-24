// capabilities 13.6.1 "Define content management strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_6_1 } from "../../pcf/p13-6-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_6_1, {
  title: "Define content management strategy",
  activities: {
    "13.6.1.1": activity({
      title: "Establish content management objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.1.2": activity({
      title: "Develop content management governance model",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.1.3": activity({
      title: "Develop content management funding models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.1.4": activity({
      title: "Develop core content management methodologies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.1.5": activity({
      title: "Assess content management IT needs and engage IT function",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.1.6": activity({
      title: "Develop content management training and communication plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.1.7": activity({
      title: "Develop strategic measures and indicators for content management",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.1.8": activity({
      title: "Manage content intelligence and insights",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
