// human-capital 7.6.1 "Manage promotion and demotion process". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_6_1 } from "../pcf/p7-6-1.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e7_6_1, {
  title: "Manage promotion and demotion process",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["human-capital/7.1.1"] },
  writes: ["decisions/*", "people"],
});
