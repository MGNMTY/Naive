// risk-and-compliance 11.3.6 "Amend or create policy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_3_6 } from "../../pcf/p11-3-6.ts";
import { process } from "../../../../engine/program/program.ts";
import { E11_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

export const program = process(e11_3_6, {
  title: "Amend or create policy",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E11_1_1] },
  writes: [DecisionRecord, Obligation, Risk, Handoff],
});
