// strategy 1.3.6 "Review execution of strategic initiatives". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_3_6 } from "../pcf/p1-3-6.ts";
import { process } from "../../../engine/program/program.ts";

export const program = process(e1_3_6, {
  title: "Review execution of strategic initiatives",
  activities: {},
  triggers: [{ kind: "schedule", every: "monthly" }, { kind: "request" }],
  requires: { meetings: ["strategy/1.1.1"], records: ["strategy/goals", "strategy/icp", "strategy/pre-registration", "strategy/problem"] },
  writes: ["decisions/*", "strategy/goals/[id]"],
});
