// service-delivery 5.3.3 "Operate service delivery system". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_3_3 } from "../pcf/p5-3-3.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e5_3_3, {
  title: "Operate service delivery system",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: ["service-delivery/5.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]", "service-delivery/engagements/[id]"],
});
