// assets 10.2.1 "Manage capital program for assets". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_2_1 } from "../../pcf/p10-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e10_2_1, {
  title: "Manage capital program for assets",
  activities: {
    "10.2.1.1": activity({
      title: "Define capital investment plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.1.2": activity({
      title: "Monitor capital program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.1.3": activity({
      title: "Secure construction financing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [DecisionRecord],
});
