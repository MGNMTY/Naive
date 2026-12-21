// risk-and-compliance 11.3.1 "Create remediation plans". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_3_1 } from "../pcf/p11-3-1.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e11_3_1, {
  title: "Create remediation plans",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["risk-and-compliance/11.1.1"] },
  writes: ["decisions/*", "legal/obligations/[id]", "legal/risks/[id]", "operations/handoff/[id]"],
});
