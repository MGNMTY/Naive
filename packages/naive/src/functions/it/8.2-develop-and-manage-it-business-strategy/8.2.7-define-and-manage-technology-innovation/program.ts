// it 8.2.7 "Define and manage technology innovation". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_2_7 } from "../../pcf/p8-2-7.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_2_7, {
  title: "Define and manage technology innovation",
  activities: {
    "8.2.7.1": activity({
      title: "Establish selection criteria for research initiatives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.2": activity({
      title: "Analyze emerging technology concepts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.3": activity({
      title: "Identify technology concepts and capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.4": activity({
      title: "Execute IT research projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.5": activity({
      title: "Evaluate IT research project outcomes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.6": activity({
      title: "Identify and promote viable concepts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.7": activity({
      title: "Develop and plan IT investment projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord],
});
