// external-relationships 12.4.2 "Manage corporate governance policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_4_2 } from "../pcf/p12-4-2.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e12_4_2, {
  title: "Manage corporate governance policies",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["external-relationships/12.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]"],
});
