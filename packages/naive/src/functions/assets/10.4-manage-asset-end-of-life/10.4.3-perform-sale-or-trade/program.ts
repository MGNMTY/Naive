// assets 10.4.3 "Perform sale or trade". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_3 } from "../../pcf/p10-4-3.ts";
import { process } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";

export const program = process(e10_4_3, {
  title: "Perform sale or trade",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [FixedAsset, DecisionRecord],
});
