// it 8.2.4 "Define IT service management strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_2_4 } from "../../pcf/p8-2-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_2_4, {
  title: "Define IT service management strategy",
  activities: {
    "8.2.4.1": activity({
      title: "Establish IT service management strategy and goals",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.4.2": activity({
      title: "Identify IT service operating and process requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.4.3": activity({
      title: "Define IT service catalog",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.4.4": activity({
      title: "Establish IT service management framework",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.4.5": activity({
      title: "Define and implement IT service management",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.4.6": activity({
      title: "Define and deploy support service management process tools and methods",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.4.7": activity({
      title: "Monitor and report IT performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
