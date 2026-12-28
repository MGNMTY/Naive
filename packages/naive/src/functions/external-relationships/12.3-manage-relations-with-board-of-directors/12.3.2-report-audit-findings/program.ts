// external-relationships 12.3.2 "Report audit findings". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_3_2 } from "./element.ts";
import { draftTheReportRule } from "./reads-the-findings.ts";
import { process } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { StakeholderUpdate } from "../../../../records/types/stakeholder-update.record.ts";

export const program = process(e12_3_2, {
  title: "Report audit findings",
  activities: {},
  unplaced: [draftTheReportRule],
  triggers: [{ kind: "request" }],
  writes: [DecisionRecord, StakeholderUpdate, Handoff],
});
