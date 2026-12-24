// finance 9.10.3 "Monitor currency exposure/hedge currency". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_10_3 } from "./element.ts";
import { measureTheExposureRule } from "./measure-the-exposure.ts";
import { process } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_10_3, {
  title: "Monitor currency exposure/hedge currency",
  activities: {},
  unplaced: [measureTheExposureRule],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
