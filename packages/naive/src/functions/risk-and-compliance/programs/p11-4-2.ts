// risk-and-compliance 11.4.2 "Perform continuous business operations planning". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_4_2 } from "../pcf/p11-4-2.ts";
import { CODE_STEPS } from "../../../engine/element-code/risk-and-compliance.ts";
import { codeStep } from "../../../engine/element-code/index.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e11_4_2, {
  title: "Perform continuous business operations planning",
  activities: {},
  unplaced: [codeStep(CODE_STEPS, "risk-and-compliance/11-4-2-perform-continuous-business-operations-planning", "plan-the-notices", "test")],
  triggers: [{ kind: "request" }],
  requires: { meetings: ["risk-and-compliance/11.1.1"] },
  writes: ["decisions/*", "legal/obligations/[id]", "operations/handoff/[id]"],
});
