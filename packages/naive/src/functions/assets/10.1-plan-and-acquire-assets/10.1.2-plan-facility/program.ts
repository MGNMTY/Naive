// assets 10.1.2 "Plan facility". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_1_2 } from "../../pcf/p10-1-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";

export const program = process(e10_1_2, {
  title: "Plan facility",
  activities: {
    "10.1.2.1": activity({
      title: "Design facility",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.1.2.2": activity({
      title: "Analyze budget",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.1.2.3": activity({
      title: "Select property",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.1.2.4": activity({
      title: "Negotiate terms for facility",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.1.2.5": activity({
      title: "Manage construction or modification to building",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [Lease, DecisionRecord],
});
