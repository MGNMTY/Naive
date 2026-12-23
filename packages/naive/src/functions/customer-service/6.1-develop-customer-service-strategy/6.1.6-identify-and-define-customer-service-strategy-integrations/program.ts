// customer-service 6.1.6 "Identify and define customer service strategy integrations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_1_6 } from "../../pcf/p6-1-6.ts";
import { process } from "../../../../engine/program/program.ts";
import { E6_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { anyToolConnected } from "./any-tool-connected.ts";

export const program = process(e6_1_6, {
  title: "Identify and define customer service strategy integrations",
  activities: {},
  unplaced: [anyToolConnected],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, Handoff, SupportPolicy],
});
