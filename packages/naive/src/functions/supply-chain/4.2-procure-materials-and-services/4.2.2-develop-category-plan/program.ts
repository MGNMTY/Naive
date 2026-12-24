// supply-chain 4.2.2 "Develop category plan". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_2_2 } from "../../pcf/p4-2-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e4_2_2, {
  title: "Develop category plan",
  activities: {
    "4.2.2.1": activity({
      title: "Analyze category/product positioning and performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.2.2": activity({
      title: "Forecast demand for each category by market",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.2.3": activity({
      title: "Assign revenue and margin targets to each category",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord],
});
