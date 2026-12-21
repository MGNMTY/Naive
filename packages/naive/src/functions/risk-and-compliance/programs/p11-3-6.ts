// risk-and-compliance 11.3.6 "Amend or create policy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_3_6 } from "../pcf/p11-3-6.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e11_3_6, {
  title: "Amend or create policy",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["risk-and-compliance/11.1.1"] },
  writes: ["decisions/*", "legal/obligations/[id]", "legal/risks/[id]", "operations/handoff/[id]"],
});
