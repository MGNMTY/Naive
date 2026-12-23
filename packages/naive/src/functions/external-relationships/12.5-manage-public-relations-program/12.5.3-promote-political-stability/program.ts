// external-relationships 12.5.3 "Promote political stability". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_5_3 } from "../../pcf/p12-5-3.ts";
import { process } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e12_5_3, {
  title: "Promote political stability",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, Handoff],
});
