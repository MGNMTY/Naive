// finance 9.10.3 "Monitor currency exposure/hedge currency". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_10_3 } from "../pcf/p9-10-3.ts";
import { CODE_STEPS } from "../../../engine/element-code/finance.ts";
import { codeStep } from "../../../engine/element-code/index.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e9_10_3, {
  title: "Monitor currency exposure/hedge currency",
  activities: {},
  unplaced: [codeStep(CODE_STEPS, "finance/9-10-3-monitor-currency-exposure-hedge-currency", "measure-the-exposure", "test")],
  triggers: [{ kind: "request" }],
  requires: { meetings: ["finance/9.1.1"] },
  writes: ["decisions/*"],
});
