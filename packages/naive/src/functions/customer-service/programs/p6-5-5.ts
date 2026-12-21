// customer-service 6.5.5 "Evaluate recall performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_5 } from "../pcf/p6-5-5.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e6_5_5, {
  title: "Evaluate recall performance",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["customer-service/6.1.1"] },
  writes: ["decisions/*"],
});
