// finance 9.11.6 "Communicate with customs". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_11_6 } from "../pcf/p9-11-6.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e9_11_6, {
  title: "Communicate with customs",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["finance/9.1.1"] },
  writes: ["decisions/*"],
});
