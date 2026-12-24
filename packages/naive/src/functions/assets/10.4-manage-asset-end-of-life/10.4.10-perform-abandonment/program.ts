// assets 10.4.10 "Perform abandonment". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_10 } from "../../pcf/p10-4-10.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";

export const program = process(e10_4_10, {
  title: "Perform abandonment",
  activities: {
    "10.4.10.1": activity({
      title: "Demolish and secure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.10.2": activity({
      title: "Restore site",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.10.3": activity({
      title: "Monitor site for duration of time required by regulators",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.10.4": activity({
      title: "Prepare handover to new operator or landowner",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [Lease, FixedAsset, DecisionRecord],
});
