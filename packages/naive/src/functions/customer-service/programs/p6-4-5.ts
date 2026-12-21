// customer-service 6.4.5 "Monitor and audit recall effectiveness". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_4_5 } from "../pcf/p6-4-5.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e6_4_5, {
  title: "Monitor and audit recall effectiveness",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["customer-service/6.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]"],
});
