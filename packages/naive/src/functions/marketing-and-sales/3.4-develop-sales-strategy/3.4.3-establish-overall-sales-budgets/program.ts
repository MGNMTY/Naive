// marketing-and-sales 3.4.3 "Establish overall sales budgets". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_4_3 } from "./element.ts";
import { calculateProductMarketShareRule } from "./3.4.3.1-calculate-product-market-share/serviceable-market-known.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e3_4_3, {
  title: "Establish overall sales budgets",
  activities: {
    "3.4.3.1": activity({
      title: "Calculate product market share",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(calculateProductMarketShareRule)],
      tasks: {},
    }),
    "3.4.3.2": activity({
      title: "Calculate product revenue",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.3.3": activity({
      title: "Determine variable costs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.3.4": activity({
      title: "Determine overhead and fixed costs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.3.5": activity({
      title: "Calculate net profit",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.3.6": activity({
      title: "Create budget",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff],
});
