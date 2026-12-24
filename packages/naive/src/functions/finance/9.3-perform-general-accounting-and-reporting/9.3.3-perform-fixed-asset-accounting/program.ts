// finance 9.3.3 "Perform fixed-asset accounting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_3_3 } from "../../pcf/p9-3-3.ts";
import { CODE_STEPS } from "../../../../engine/element-code/finance.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_3_3, {
  title: "Perform fixed-asset accounting",
  activities: {
    "9.3.3.1": activity({
      title: "Establish fixed-asset policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.3.2": activity({
      title: "Maintain fixed-asset master data files",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "finance/9-3-3-perform-fixed-asset-accounting", "asset-master-data", "test"))],
      tasks: {},
    }),
    "9.3.3.3": activity({
      title: "Process and record fixed-asset additions and retires",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.3.4": activity({
      title: "Process and record fixed-asset adjustments, enhancements, revaluations, and transfers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.3.5": activity({
      title: "Process and record fixed-asset maintenance and repair expenses",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.3.6": activity({
      title: "Calculate and record depreciation expense",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "finance/9-3-3-perform-fixed-asset-accounting", "depreciation", "test"))],
      tasks: {},
    }),
    "9.3.3.7": activity({
      title: "Reconcile fixed-asset ledger",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.3.8": activity({
      title: "Track fixed-assets including physical inventory",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "finance/9-3-3-perform-fixed-asset-accounting", "track-assets", "test"))],
      tasks: {},
    }),
    "9.3.3.9": activity({
      title: "Provide fixed-asset data to support tax, statutory, and regulatory reporting",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
