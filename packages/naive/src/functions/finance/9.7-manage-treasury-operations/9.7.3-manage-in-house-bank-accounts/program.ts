// finance 9.7.3 "Manage in-house bank accounts". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_3 } from "../../pcf/p9-7-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_7_3, {
  title: "Manage in-house bank accounts",
  activities: {
    "9.7.3.1": activity({
      title: "Manage in-house bank accounts for subsidiaries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.2": activity({
      title: "Manage and facilitate inter-company borrowing transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.3": activity({
      title: "Manage centralized outgoing payments on behalf of subsidiaries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.4": activity({
      title: "Manage central incoming payments on behalf of subsidiaries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.5": activity({
      title: "Manage internal payments and netting transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.6": activity({
      title: "Calculate interest and fees for in-house bank accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.7": activity({
      title: "Provide account statements for in-house bank accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
