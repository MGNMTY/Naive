// external-relationships 12.1.3 "Communicate with shareholders". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_1_3 } from "../../pcf/p12-1-3.ts";
import { process } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Investor } from "../../../../records/types/investor.record.ts";
import { StakeholderUpdate } from "../../../../records/types/stakeholder-update.record.ts";

export const program = process(e12_1_3, {
  title: "Communicate with shareholders",
  activities: {},
  triggers: [{ kind: "schedule", every: "monthly" }, { kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, StakeholderUpdate, Investor, Handoff],
});
