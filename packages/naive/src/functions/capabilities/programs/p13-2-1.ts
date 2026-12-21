// capabilities 13.2.1 "Manage portfolio". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_2_1 } from "../pcf/p13-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e13_2_1, {
  title: "Manage portfolio",
  activities: {
    "13.2.1.1": activity({
      title: "Establish portfolio strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.1.2": activity({
      title: "Define portfolio governance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.1.3": activity({
      title: "Monitor and control portfolio",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: ["capabilities/13.1.1"] },
  writes: ["capabilities/processes/[id]", "decisions/*", "operations/handoff/[id]"],
});
