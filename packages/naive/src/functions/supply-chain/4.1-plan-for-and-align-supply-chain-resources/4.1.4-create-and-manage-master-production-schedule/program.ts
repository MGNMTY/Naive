// supply-chain 4.1.4 "Create and manage master production schedule". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_4 } from "../../pcf/p4-1-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e4_1_4, {
  title: "Create and manage master production schedule",
  activities: {
    "4.1.4.1": activity({
      title: "Model production network to enable simulation and optimization",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.4.2": activity({
      title: "Create master production schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.4.3": activity({
      title: "Maintain master production schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord],
});
