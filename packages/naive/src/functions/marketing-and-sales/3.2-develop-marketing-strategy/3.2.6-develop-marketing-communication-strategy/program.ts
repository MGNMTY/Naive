// marketing-and-sales 3.2.6 "Develop marketing communication strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_2_6 } from "../../pcf/p3-2-6.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e3_2_6, {
  title: "Develop marketing communication strategy",
  activities: {
    "3.2.6.1": activity({
      title: "Develop customer communication calendar",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.6.2": activity({
      title: "Define public relations (PR) strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.6.3": activity({
      title: "Define direct marketing strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.6.4": activity({
      title: "Define internal marketing communication strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.6.5": activity({
      title: "Identify new media for marketing communication",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.6.6": activity({
      title: "Define new media communication strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.6.7": activity({
      title: "Define point of sale (POS) communication strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.6.8": activity({
      title: "Define communication guidelines and mechanisms",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff],
});
