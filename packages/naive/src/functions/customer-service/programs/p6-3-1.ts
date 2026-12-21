// customer-service 6.3.1 "Register products". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_3_1 } from "../pcf/p6-3-1.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e6_3_1, {
  title: "Register products",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["customer-service/6.1.1"] },
  writes: ["decisions/*", "support/cases/[id]"],
});
