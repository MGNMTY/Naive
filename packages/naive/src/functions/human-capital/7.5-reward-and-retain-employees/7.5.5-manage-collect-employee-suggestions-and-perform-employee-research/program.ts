// human-capital 7.5.5 "Manage/Collect employee suggestions and perform employee research". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_5_5 } from "../../pcf/p7-5-5.ts";
import { process } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_5_5, {
  title: "Manage/Collect employee suggestions and perform employee research",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});
