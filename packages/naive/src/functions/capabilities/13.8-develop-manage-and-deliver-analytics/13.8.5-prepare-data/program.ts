// capabilities 13.8.5 "Prepare data". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_8_5 } from "./element.ts";
import { process } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e13_8_5, {
  title: "Prepare data",
  activities: {},
  triggers: [{ kind: "request" }],
  writes: [DecisionRecord, Handoff],
});
