// assets 10.2.4 "Manage asset construction". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_2_4 } from "../../pcf/p10-2-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";

export const program = process(e10_2_4, {
  title: "Manage asset construction",
  activities: {
    "10.2.4.1": activity({
      title: "Monitor work performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.4.2": activity({
      title: "Undertake construction quality control",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.4.3": activity({
      title: "Create work and asset records",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.4.4": activity({
      title: "Manage safety, security, and access to sites",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.4.5": activity({
      title: "Schedule and perform commissioning",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [FixedAsset, DecisionRecord],
});
