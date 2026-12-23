// external-relationships 12.3.2 "Report audit findings". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_3_2 } from "../../pcf/p12-3-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/external-relationships.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { process } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { StakeholderUpdate } from "../../../../records/types/stakeholder-update.record.ts";

export const program = process(e12_3_2, {
  title: "Report audit findings",
  activities: {},
  unplaced: [codeStep(CODE_STEPS, "external-relationships/12-3-2-report-audit-findings", "draft-the-report", "test")],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, StakeholderUpdate, Handoff],
});
