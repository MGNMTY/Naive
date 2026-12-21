// strategy 1.4.3 "Establish business model governance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_4_3 } from "../pcf/p1-4-3.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e1_4_3, {
  title: "Establish business model governance",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["strategy/1.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]"],
});
