// external-relationships 12.1.2 "Plan, build, and manage analyst relations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_1_2 } from "../../pcf/p12-1-2.ts";
import { process } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e12_1_2, {
  title: "Plan, build, and manage analyst relations",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, Handoff],
});
