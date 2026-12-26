// finance 9.3.3 "Perform fixed-asset accounting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
// The register is Assets' to change, so what is wrong with it is asked for: corrections, a yearly count, and a finding on what is lost (EE-543).

import { e9_3_3 } from "./element.ts";
import { assetMasterDataRule } from "./9.3.3.2-maintain-fixed-asset-master-data-files/asset-master-data.ts";
import { depreciationRule } from "./9.3.3.6-calculate-and-record-depreciation-expense/asset-in-use-with-useful-life.ts";
import { activity, asWhen, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { askedAndSaid, asksInCode, opensToAsk } from "../../asks-for-records.ts";
import { saysFigures } from "../../figures-and-words.ts";
import { correctionsWanted, registerGaps } from "./9.3.3.2-maintain-fixed-asset-master-data-files/register-gaps.ts";
import { countAndFindings, countFigures } from "./9.3.3.8-track-fixed-assets-including-physical-inventory/yearly-count.ts";
import { besideTheSchedule, registerForTax, taxSchedule } from "./9.3.3.9-provide-fixed-asset-data-to-support-tax-statutory-and-regulatory-reporting/tax-schedule.ts";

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
      entry: opensToAsk(correctionsWanted),
      exit: askedAndSaid(correctionsWanted, registerGaps),
      when: [asWhen(assetMasterDataRule)],
      tasks: asksInCode(correctionsWanted),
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
      when: [asWhen(depreciationRule)],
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
      entry: opensToAsk(countAndFindings),
      exit: askedAndSaid(countAndFindings, countFigures),
      tasks: asksInCode(countAndFindings),
    }),
    "9.3.3.9": activity({
      title: "Provide fixed-asset data to support tax, statutory, and regulatory reporting",
      entry: registerForTax,
      exit: saysFigures("the asset figures for the tax return are said", [FixedAsset, JournalEntry], taxSchedule, besideTheSchedule),
      tasks: {},
    }),
  },
  // A schedule and no record trigger, which is a true cycle and no matter of order: this process and Strategy 1.1.4 each read the
  // requests the other writes, so each would start the other (check-programs, B15 AE-1). Weekly: a bill or a new year brings the next question.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
});
