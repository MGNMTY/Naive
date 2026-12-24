// products 2.3.5 "Develop recall strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_3_5 } from "../../pcf/p2-3-5.ts";
import { process } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e2_3_5, {
  title: "Develop recall strategy",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff],
});
