// assets 10.3.3 "Perform asset maintenance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_3_3 } from "../../pcf/p10-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";

export const program = process(e10_3_3, {
  title: "Perform asset maintenance",
  activities: {
    "10.3.3.1": activity({
      title: "Perform preventative asset maintenance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.3.2": activity({
      title: "Perform routine asset maintenance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.3.3": activity({
      title: "Perform corrective asset maintenance and repairs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.3.4": activity({
      title: "Identify unplanned maintenance requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.3.5": activity({
      title: "Perform unplanned maintenance and repairs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [FixedAsset, DecisionRecord],
});
