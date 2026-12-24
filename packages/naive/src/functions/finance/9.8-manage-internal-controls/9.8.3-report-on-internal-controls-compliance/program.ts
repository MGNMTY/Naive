// finance 9.8.3 "Report on internal controls compliance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_8_3 } from "../../pcf/p9-8-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_8_3, {
  title: "Report on internal controls compliance",
  activities: {
    "9.8.3.1": activity({
      title: "Report to external auditors",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.3.2": activity({
      title: "Report to regulators, share-/debt-holders, securities exchanges, etc.",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.3.3": activity({
      title: "Report to third parties",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.3.4": activity({
      title: "Report to internal management",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
