// assets 10.4.8 "Ship hazardous material". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_8 } from "../pcf/p10-4-8.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e10_4_8, {
  title: "Ship hazardous material",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["assets/10.1.1"] },
  writes: ["decisions/*"],
});
