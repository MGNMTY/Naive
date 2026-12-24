// finance 9.10.1 "Monitor international rates". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_10_1 } from "../../pcf/p9-10-1.ts";
import { CODE_STEPS } from "../../../../engine/element-code/finance.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { process } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_10_1, {
  title: "Monitor international rates",
  activities: {},
  unplaced: [codeStep(CODE_STEPS, "finance/9-10-1-monitor-international-rates", "record-the-rates", "test")],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
