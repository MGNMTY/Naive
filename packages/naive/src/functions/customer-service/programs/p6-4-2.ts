// customer-service 6.4.2 "Assess the likelihood and consequences of occurrence of any hazards". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_4_2 } from "../pcf/p6-4-2.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e6_4_2, {
  title: "Assess the likelihood and consequences of occurrence of any hazards",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["customer-service/6.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]"],
});
