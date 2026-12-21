// assets 10.1.4 "Manage facilities operations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_1_4 } from "../pcf/p10-1-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e10_1_4, {
  title: "Manage facilities operations",
  activities: {
    "10.1.4.1": activity({
      title: "Relocate people",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.1.4.2": activity({
      title: "Relocate material and tools",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.1.4.3": activity({
      title: "Provide facility access and security",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "monthly" }, { kind: "request" }],
  requires: { meetings: ["assets/10.1.1"] },
  writes: ["assets/register/[id]", "decisions/*"],
});
