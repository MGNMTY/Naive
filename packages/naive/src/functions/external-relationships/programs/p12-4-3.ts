// external-relationships 12.4.3 "Develop and perform preventive law programs". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_4_3 } from "../pcf/p12-4-3.ts";
import { CODE_STEPS } from "../../../engine/element-code/external-relationships.ts";
import { codeStep } from "../../../engine/element-code/index.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e12_4_3, {
  title: "Develop and perform preventive law programs",
  activities: {},
  unplaced: [codeStep(CODE_STEPS, "external-relationships/12-4-3-develop-and-perform-preventive-law-programs", "check-the-public-claims", "test")],
  triggers: [{ kind: "request" }],
  requires: { meetings: ["external-relationships/12.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]"],
});
