// marketing-and-sales 3.4.5 "Establish customer management measures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_4_5 } from "../../pcf/p3-4-5.ts";
import { CODE_STEPS } from "../../../../engine/element-code/marketing-and-sales.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { process } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e3_4_5, {
  title: "Establish customer management measures",
  activities: {},
  unplaced: [codeStep(CODE_STEPS, "marketing-and-sales/3-4-5-establish-customer-management-measures", "list-what-the-records-can-count", "body")],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord],
});
