// customer-service 6.1.5 "Establish target service level for each customer segment". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_1_5 } from "../../pcf/p6-1-5.ts";
import { process } from "../../../../engine/program/program.ts";
import { E6_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";

export const program = process(e6_1_5, {
  title: "Establish target service level for each customer segment",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, SupportPolicy],
});
