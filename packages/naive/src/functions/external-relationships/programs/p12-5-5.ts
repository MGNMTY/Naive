// external-relationships 12.5.5 "Issue press releases". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_5_5 } from "../pcf/p12-5-5.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e12_5_5, {
  title: "Issue press releases",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["external-relationships/12.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]"],
});
