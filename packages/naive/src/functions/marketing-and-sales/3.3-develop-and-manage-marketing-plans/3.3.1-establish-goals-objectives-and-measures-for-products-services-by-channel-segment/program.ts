// marketing-and-sales 3.3.1 "Establish goals, objectives, and measures for products/services by channel/segment". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_1 } from "../../pcf/p3-3-1.ts";
import { process } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e3_3_1, {
  title: "Establish goals, objectives, and measures for products/services by channel/segment",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff],
});
