// it 8.1.5 "Develop and manage IT service levels". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_5 } from "../../pcf/p8-1-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_1_5, {
  title: "Develop and manage IT service levels",
  activities: {
    "8.1.5.1": activity({
      title: "Understand IT service requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.5.2": activity({
      title: "Forecast IT service demand",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.5.3": activity({
      title: "Maintain IT services catalog",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.5.4": activity({
      title: "Define service level agreement",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.5.5": activity({
      title: "Maintain IT customer contracts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.5.6": activity({
      title: "Negotiate and establish service level agreements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.5.7": activity({
      title: "Develop and maintain improvement processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
