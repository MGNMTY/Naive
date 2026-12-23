// marketing-and-sales 3.3.6 "Analyze and respond to customer insight". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_6 } from "../../pcf/p3-3-6.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e3_3_6, {
  title: "Analyze and respond to customer insight",
  activities: {
    "3.3.6.1": activity({
      title: "Monitor and respond to social media activity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.6.2": activity({
      title: "Analyze customer website activity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.6.3": activity({
      title: "Analyze customer purchase patterns",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.6.4": activity({
      title: "Develop business rules to provide personalized offers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.6.5": activity({
      title: "Monitor effectiveness of personalized offers and adjust offers accordingly",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff],
});
