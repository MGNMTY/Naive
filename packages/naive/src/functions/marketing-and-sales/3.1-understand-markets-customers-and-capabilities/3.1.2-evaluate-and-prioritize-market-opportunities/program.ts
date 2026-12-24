// marketing-and-sales 3.1.2 "Evaluate and prioritize market opportunities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_1_2 } from "../../pcf/p3-1-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e3_1_2, {
  title: "Evaluate and prioritize market opportunities",
  activities: {
    "3.1.2.1": activity({
      title: "Quantify market opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.1.2.2": activity({
      title: "Determine target segments",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.1.2.2.1": task.hole("Identify under-served and saturated market segments", "not written yet"),
      },
    }),
    "3.1.2.3": activity({
      title: "Prioritize opportunities consistent with capabilities and overall business strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.1.2.4": activity({
      title: "Validate opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.1.2.4.1": task.hole("Test with customers/consumers", "not written yet"),
        "3.1.2.4.2": task.hole("Confirm internal capabilities", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord],
});
