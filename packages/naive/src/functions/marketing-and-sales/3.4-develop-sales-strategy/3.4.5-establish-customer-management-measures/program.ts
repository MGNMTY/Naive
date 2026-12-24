// marketing-and-sales 3.4.5 "Establish customer management measures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_4_5 } from "./element.ts";
import { listWhatTheRecordsCanCountRule } from "./what-the-records-can-count.ts";
import { process } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e3_4_5, {
  title: "Establish customer management measures",
  activities: {},
  unplaced: [listWhatTheRecordsCanCountRule],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord],
});
