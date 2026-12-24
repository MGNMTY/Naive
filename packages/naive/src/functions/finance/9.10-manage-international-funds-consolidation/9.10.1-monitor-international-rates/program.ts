// finance 9.10.1 "Monitor international rates". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_10_1 } from "./element.ts";
import { recordTheRatesRule } from "./record-the-rates.ts";
import { process } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_10_1, {
  title: "Monitor international rates",
  activities: {},
  unplaced: [recordTheRatesRule],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
