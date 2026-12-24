// finance 9.7.5 "Monitor and execute risk and hedging transactions". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_5 } from "../../pcf/p9-7-5.ts";
import { CODE_STEPS } from "../../../../engine/element-code/finance.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_7_5, {
  title: "Monitor and execute risk and hedging transactions",
  activities: {
    "9.7.5.1": activity({
      title: "Develop risk management/hedging strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.5.2": activity({
      title: "Manage interest rate risk",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "9.7.5.2.1": task.hole("Manage interest rate market data", "not written yet"),
        "9.7.5.2.2": task.hole("Determine interest rate exposure for all markets", "not written yet"),
        "9.7.5.2.3": task.hole("Determine interest rate hedge requirements in accordance with risk policy", "not written yet"),
        "9.7.5.2.4": task.hole("Execute interest rate trades", "not written yet"),
      },
    }),
    "9.7.5.3": activity({
      title: "Manage foreign exchange risk",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "finance/9-7-5-monitor-and-execute-risk-and-hedging-transactions", "foreign-exchange-risk", "test"))],
      tasks: {
        "9.7.5.3.1": task.hole("Manage foreign exchange market data", "not written yet"),
        "9.7.5.3.2": task.hole("Determine foreign exchange exposure for all currencies", "not written yet"),
        "9.7.5.3.3": task.hole("Determine foreign exchange hedge requirements in accordance with risk policy", "not written yet"),
        "9.7.5.3.4": task.hole("Execute foreign exchange trades", "not written yet"),
        "9.7.5.3.5": task.hole("Manage foreign exchange balance sheet risk", "not written yet"),
      },
    }),
    "9.7.5.4": activity({
      title: "Manage exposure risk",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "9.7.5.4.1": task.hole("Determine current customer exposures and limit exceptions", "not written yet"),
        "9.7.5.4.2": task.hole("Resolve customer exposure limit violations", "not written yet"),
        "9.7.5.4.3": task.hole("Manage customer collateral", "not written yet"),
        "9.7.5.4.4": task.hole("Perform annual customer credit reviews", "not written yet"),
      },
    }),
    "9.7.5.5": activity({
      title: "Execute hedging transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "9.7.5.5.1": task.hole("Measure physical positions", "not written yet"),
        "9.7.5.5.2": task.hole("Establish hedges", "not written yet"),
        "9.7.5.5.3": task.hole("Unwind hedges", "not written yet"),
        "9.7.5.5.4": task.hole("Evaluate and refine hedging positions", "not written yet"),
        "9.7.5.5.5": task.hole("Monitor credit", "not written yet"),
      },
    }),
    "9.7.5.6": activity({
      title: "Produce hedge accounting transactions and reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
