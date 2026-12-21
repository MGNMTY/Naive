// finance 9.7.2 "Manage cash". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_2 } from "../pcf/p9-7-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e9_7_2, {
  title: "Manage cash",
  activities: {
    "9.7.2.1": activity({
      title: "Manage and reconcile cash positions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.2.2": activity({
      title: "Manage cash equivalents",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.2.3": activity({
      title: "Process and oversee electronic fund transfers (EFTs)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.2.4": activity({
      title: "Develop cash flow forecasts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.2.5": activity({
      title: "Manage cash flows",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.2.6": activity({
      title: "Produce cash management accounting transactions and reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.2.7": activity({
      title: "Manage and oversee banking relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.2.8": activity({
      title: "Analyze, negotiate, resolve, and confirm bank fees",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: ["finance/9.1.1"] },
  writes: ["decisions/*", "finance/budget/[id]", "finance/spend/[id]", "money/[id]", "purpose/money/summary"],
});
