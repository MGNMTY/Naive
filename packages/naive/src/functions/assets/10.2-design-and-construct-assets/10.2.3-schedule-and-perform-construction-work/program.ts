// assets 10.2.3 "Schedule and perform construction work". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_2_3 } from "../../pcf/p10-2-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";

export const program = process(e10_2_3, {
  title: "Schedule and perform construction work",
  activities: {
    "10.2.3.1": activity({
      title: "Schedule construction work",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.3.2": activity({
      title: "Obtain resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.3.3": activity({
      title: "Construct new assets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.3.4": activity({
      title: "Augment existing assets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.3.5": activity({
      title: "Renew/Replace assets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [FixedAsset, DecisionRecord],
});
