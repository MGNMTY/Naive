// finance 9.11.10 "Prepare letter of credit". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_11_10 } from "../pcf/p9-11-10.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e9_11_10, {
  title: "Prepare letter of credit",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["finance/9.1.1"] },
  writes: ["decisions/*"],
});
