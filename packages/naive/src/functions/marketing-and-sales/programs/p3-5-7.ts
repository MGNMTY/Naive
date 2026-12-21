// marketing-and-sales 3.5.7 "Perform field sales". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_7 } from "../pcf/p3-5-7.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e3_5_7, {
  title: "Perform field sales",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["marketing-and-sales/3.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]", "sales/opportunities/[id]"],
});
