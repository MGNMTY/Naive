// risk-and-compliance 11.4.4 "Maintain continuous business operations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_4_4 } from "../../pcf/p11-4-4.ts";
import { process } from "../../../../engine/program/program.ts";
import { E11_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

export const program = process(e11_4_4, {
  title: "Maintain continuous business operations",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E11_1_1] },
  writes: [DecisionRecord, Obligation, Risk, Handoff],
});
