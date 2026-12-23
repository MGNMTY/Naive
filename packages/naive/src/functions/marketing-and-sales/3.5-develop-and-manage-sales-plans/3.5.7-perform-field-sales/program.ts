// marketing-and-sales 3.5.7 "Perform field sales". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_7 } from "../../pcf/p3-5-7.ts";
import { process } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";

export const program = process(e3_5_7, {
  title: "Perform field sales",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff, Opportunity],
});
