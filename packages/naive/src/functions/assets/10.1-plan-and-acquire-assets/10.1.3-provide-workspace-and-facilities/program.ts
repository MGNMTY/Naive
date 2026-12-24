// assets 10.1.3 "Provide workspace and facilities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_1_3 } from "../../pcf/p10-1-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";

export const program = process(e10_1_3, {
  title: "Provide workspace and facilities",
  activities: {
    "10.1.3.1": activity({
      title: "Acquire workspace and facilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.1.3.2": activity({
      title: "Change fit/form/function of workspace and facilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [Lease, FixedAsset, DecisionRecord],
});
