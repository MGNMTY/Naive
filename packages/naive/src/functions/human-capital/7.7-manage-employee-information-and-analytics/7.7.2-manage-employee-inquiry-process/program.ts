// human-capital 7.7.2 "Manage employee inquiry process". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_7_2 } from "../../pcf/p7-7-2.ts";
import { process } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_7_2, {
  title: "Manage employee inquiry process",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});
