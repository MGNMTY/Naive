// assets 10.3.2 "Manage asset maintenance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_3_2 } from "../../pcf/p10-3-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";

export const program = process(e10_3_2, {
  title: "Manage asset maintenance",
  activities: {
    "10.3.2.1": activity({
      title: "Schedule maintenance work",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.2": activity({
      title: "Obtain required resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.3": activity({
      title: "Undertake quality control",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.4": activity({
      title: "Update work and asset records",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.5": activity({
      title: "Manage maintenance work safety",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.6": activity({
      title: "Define maintenance performance targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.2.7": activity({
      title: "Monitor maintenance performance against targets/contracts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [FixedAsset, DecisionRecord],
});
