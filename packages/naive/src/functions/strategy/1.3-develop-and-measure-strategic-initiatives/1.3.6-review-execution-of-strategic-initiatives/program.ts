// strategy 1.3.6 "Review execution of strategic initiatives". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_3_6 } from "../../pcf/p1-3-6.ts";
import { process } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

export const program = process(e1_3_6, {
  title: "Review execution of strategic initiatives",
  activities: {},
  triggers: [{ kind: "schedule", every: "monthly" }, { kind: "request" }],
  requires: { meetings: [E1_1_1], records: [Goal, Icp, PreRegistration, ValidationProblem] },
  writes: [DecisionRecord, Goal],
});
