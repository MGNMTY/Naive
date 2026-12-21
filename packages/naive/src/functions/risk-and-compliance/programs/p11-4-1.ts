// risk-and-compliance 11.4.1 "Develop the business resilience strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_4_1 } from "../pcf/p11-4-1.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e11_4_1, {
  title: "Develop the business resilience strategy",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["risk-and-compliance/11.1.1"] },
  writes: ["decisions/*", "legal/risks/[id]", "operations/handoff/[id]"],
});
