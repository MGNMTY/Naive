// customer-service 6.2.5 "Report incidents and risks to regulatory bodies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_2_5 } from "../../pcf/p6-2-5.ts";
import { process } from "../../../../engine/program/program.ts";
import { E6_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e6_2_5, {
  title: "Report incidents and risks to regulatory bodies",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord],
});
