// strategy 1.2.9 "Communicate strategies internally and externally". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_2_9 } from "../../pcf/p1-2-9.ts";
import { process } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e1_2_9, {
  title: "Communicate strategies internally and externally",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1] },
  writes: [DecisionRecord, Handoff],
});
