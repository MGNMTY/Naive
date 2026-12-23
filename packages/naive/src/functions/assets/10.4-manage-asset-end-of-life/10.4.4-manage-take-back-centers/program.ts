// assets 10.4.4 "Manage take-back centers". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_4 } from "../../pcf/p10-4-4.ts";
import { process } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";

export const program = process(e10_4_4, {
  title: "Manage take-back centers",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [FixedAsset, DecisionRecord],
});
