// capabilities 13.8.11 "Identify remedial actions". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_8_11 } from "../pcf/p13-8-11.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e13_8_11, {
  title: "Identify remedial actions",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["capabilities/13.1.1"] },
  writes: ["capabilities/processes/[id]", "decisions/*", "operations/handoff/[id]"],
});
