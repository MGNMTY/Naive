// external-relationships 12.1.3 "Communicate with shareholders". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_1_3 } from "../pcf/p12-1-3.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e12_1_3, {
  title: "Communicate with shareholders",
  activities: {},
  triggers: [{ kind: "schedule", every: "monthly" }, { kind: "request" }],
  requires: { meetings: ["external-relationships/12.1.1"] },
  writes: ["decisions/*", "investor-relations/updates/[id]", "investors/[id]", "operations/handoff/[id]"],
});
