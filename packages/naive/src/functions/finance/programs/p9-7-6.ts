// finance 9.7.6 "Manage financial fraud/dispute cases". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_6 } from "../pcf/p9-7-6.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e9_7_6, {
  title: "Manage financial fraud/dispute cases",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["finance/9.1.1"] },
  writes: ["decisions/*", "finance/spend/[id]", "money/[id]"],
});
