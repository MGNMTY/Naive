// it 8.7.4 "Develop and manage infrastructure resource planning". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_4 } from "../pcf/p8-7-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e8_7_4, {
  title: "Develop and manage infrastructure resource planning",
  activities: {
    "8.7.4.1": activity({
      title: "Develop IT service delivery strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.4.2": activity({
      title: "Assess IT infrastructure business objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.4.3": activity({
      title: "Determine ongoing IT infrastructure capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.4.4": activity({
      title: "Plan IT infrastructure change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.4.5": activity({
      title: "Plan and budget IT license usage volumes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: ["it/8.1.1"] },
  writes: ["decisions/*", "it/connections/[id]", "operations/handoff/[id]"],
});
