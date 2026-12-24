// assets 10.4.1 "Develop exit strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_1 } from "../../pcf/p10-4-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e10_4_1, {
  title: "Develop exit strategy",
  activities: {
    "10.4.1.1": activity({
      title: "Monitor useful life of assets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.1.2": activity({
      title: "Perform cost vs. benefit analysis for replacement",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [DecisionRecord],
});
