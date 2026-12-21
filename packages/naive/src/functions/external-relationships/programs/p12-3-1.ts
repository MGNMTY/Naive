// external-relationships 12.3.1 "Report financial results". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_3_1 } from "../pcf/p12-3-1.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e12_3_1, {
  title: "Report financial results",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["external-relationships/12.1.1"] },
  writes: ["decisions/*", "investor-relations/updates/[id]", "operations/handoff/[id]"],
});
