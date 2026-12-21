// capabilities 13.1.5 "Improve processes". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_1_5 } from "../pcf/p13-1-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e13_1_5, {
  title: "Improve processes",
  activities: {
    "13.1.5.1": activity({
      title: "Identify and select improvement opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.5.2": activity({
      title: "Select process improvement methodology",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.5.3": activity({
      title: "Manage improvement projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.5.4": activity({
      title: "Perform continuous improvement activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: ["capabilities/13.1.1"] },
  writes: ["capabilities/processes/[id]", "decisions/*", "operations/handoff/[id]"],
});
