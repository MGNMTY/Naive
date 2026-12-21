// risk-and-compliance 11.3.4 "Investigate legal aspects". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_3_4 } from "../pcf/p11-3-4.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e11_3_4, {
  title: "Investigate legal aspects",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["risk-and-compliance/11.1.1"] },
  writes: ["decisions/*", "legal/risks/[id]", "operations/handoff/[id]"],
});
