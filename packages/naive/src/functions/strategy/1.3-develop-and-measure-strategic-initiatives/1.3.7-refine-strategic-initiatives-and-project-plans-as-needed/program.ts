// strategy 1.3.7 "Refine strategic initiatives and project plans as needed". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_3_7 } from "./element.ts";
import { process } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";

export const program = process(e1_3_7, {
  title: "Refine strategic initiatives and project plans as needed",
  activities: {},
  triggers: [{ kind: "request" }],
  writes: [DecisionRecord, Goal],
});
