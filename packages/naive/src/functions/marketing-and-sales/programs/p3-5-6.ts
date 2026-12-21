// marketing-and-sales 3.5.6 "Perform sales at physical outlets". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_6 } from "../pcf/p3-5-6.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e3_5_6, {
  title: "Perform sales at physical outlets",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["marketing-and-sales/3.1.1"] },
  writes: ["customers/[id]", "decisions/*", "sales/opportunities/[id]"],
});
