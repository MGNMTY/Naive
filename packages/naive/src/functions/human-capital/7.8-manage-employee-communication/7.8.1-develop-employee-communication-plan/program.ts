// human-capital 7.8.1 "Develop employee communication plan". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_8_1 } from "../../pcf/p7-8-1.ts";
import { process } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_8_1, {
  title: "Develop employee communication plan",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});
