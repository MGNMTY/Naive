// strategy 1.2.4 "Coordinate and align cross-functional and process strategies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_2_4 } from "../pcf/p1-2-4.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e1_2_4, {
  title: "Coordinate and align cross-functional and process strategies",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["strategy/1.1.1"] },
  writes: ["decisions/*"],
});
