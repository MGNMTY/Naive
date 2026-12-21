// external-relationships 12.3.2 "Report audit findings". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_3_2 } from "../pcf/p12-3-2.ts";
import { CODE_STEPS } from "../../../engine/element-code/external-relationships.ts";
import { codeStep } from "../../../engine/element-code/index.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e12_3_2, {
  title: "Report audit findings",
  activities: {},
  unplaced: [codeStep(CODE_STEPS, "external-relationships/12-3-2-report-audit-findings", "draft-the-report", "test")],
  triggers: [{ kind: "request" }],
  requires: { meetings: ["external-relationships/12.1.1"] },
  writes: ["decisions/*", "investor-relations/updates/[id]", "operations/handoff/[id]"],
});
