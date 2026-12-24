// assets 10.1.1 "Develop property strategy and long term vision". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_1_1 } from "../../pcf/p10-1-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";

export const program = process(e10_1_1, {
  title: "Develop property strategy and long term vision",
  activities: {
    "10.1.1.1": activity({
      title: "Confirm alignment of property requirements with business strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "10.1.1.1.N1": task.hole("Learn the venture's equipment and space", "intake carried from assets/intake; tasks not written yet"),
      },
    }),
    "10.1.1.2": activity({
      title: "Appraise the external environment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.1.1.3": activity({
      title: "Determine build, buy, or lease decision",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  writes: [Lease, FixedAsset, DecisionRecord],
});
