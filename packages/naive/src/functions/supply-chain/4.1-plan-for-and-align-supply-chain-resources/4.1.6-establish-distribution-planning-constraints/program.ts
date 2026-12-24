// supply-chain 4.1.6 "Establish distribution planning constraints". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_6 } from "../../pcf/p4-1-6.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e4_1_6, {
  title: "Establish distribution planning constraints",
  activities: {
    "4.1.6.1": activity({
      title: "Establish distribution center layout constraints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.6.2": activity({
      title: "Establish inventory management constraints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.6.3": activity({
      title: "Establish transportation management constraints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.6.4": activity({
      title: "Establish storage management constraints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord],
});
