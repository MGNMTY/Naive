// finance 9.11.4 "Perform currency conversion". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_11_4 } from "../pcf/p9-11-4.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e9_11_4, {
  title: "Perform currency conversion",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["finance/9.1.1"] },
  writes: ["decisions/*", "finance/spend/[id]"],
});
