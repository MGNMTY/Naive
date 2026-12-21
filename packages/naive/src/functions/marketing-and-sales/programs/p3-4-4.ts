// marketing-and-sales 3.4.4 "Establish sales goals and measures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_4_4 } from "../pcf/p3-4-4.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e3_4_4, {
  title: "Establish sales goals and measures",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["marketing-and-sales/3.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]"],
});
