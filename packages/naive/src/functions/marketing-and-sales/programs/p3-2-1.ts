// marketing-and-sales 3.2.1 "Define offering and customer value proposition". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_2_1 } from "../pcf/p3-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e3_2_1, {
  title: "Define offering and customer value proposition",
  activities: {
    "3.2.1.1": activity({
      title: "Define offering and positioning",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.1.2": activity({
      title: "Develop value proposition including brand positioning for target segments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.1.3": activity({
      title: "Validate value proposition with target segments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: ["marketing-and-sales/3.1.1"] },
  writes: ["decisions/*", "marketing/message/[id]", "operations/handoff/[id]"],
});
