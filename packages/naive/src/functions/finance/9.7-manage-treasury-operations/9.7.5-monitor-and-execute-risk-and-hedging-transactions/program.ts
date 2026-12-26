// finance 9.7.5 "Monitor and execute risk and hedging transactions". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_5 } from "./element.ts";
import { foreignExchangeRiskRule } from "./9.7.5.3-manage-foreign-exchange-risk/foreign-exchange-risk.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { interestEntry, interestExit } from "./9.7.5.2-manage-interest-rate-risk/interest-rate-risk.ts";
import { currencyEntry, currencyExit } from "./9.7.5.3-manage-foreign-exchange-risk/currency-position.ts";
import { creditEntry, creditExit } from "./9.7.5.4-manage-exposure-risk/credit-exposure.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";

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
      entry: interestEntry,
      // Nothing is stored, because the figures follow from records others wrote.
      exit: { says: "what a rise in rates would cost, what falls due and what is left to cover are said", reads: [FinancialInstrument, Forecast, Policy].map(placeOf), check: interestExit },
      tasks: {
        "9.7.5.2.1": task.hole("Manage interest rate market data", "not written yet"),
        "9.7.5.2.2": task.hole("Determine interest rate exposure for all markets", "not written yet"),
        "9.7.5.2.3": task.hole("Determine interest rate hedge requirements in accordance with risk policy", "not written yet"),
        "9.7.5.2.4": task.hole("Execute interest rate trades", "not written yet"),
      },
    }),
    "9.7.5.3": activity({
      title: "Manage foreign exchange risk",
      entry: currencyEntry,
      // Nothing is stored, because the figures follow from records others wrote.
      exit: { says: "the position in each foreign currency and what a move would cost are said", reads: [JournalEntry, LedgerAccount, ExchangeRate, FinancialInstrument, Forecast, Policy].map(placeOf), check: currencyExit },
      when: [asWhen(foreignExchangeRiskRule)],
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
      entry: creditEntry,
      // Nothing is stored, because the figures follow from records others wrote.
      exit: { says: "what each customer owes, how late they pay and how far they are over their credit are said", reads: [Contract, Invoice, Payment, DecisionRecord].map(placeOf), check: creditExit },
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
  // A schedule and no record trigger: what it reads is written all over the business, so a start on a record would put it
  // beside other writers of one record type with no order between them (check-programs.ts, AE-3).
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
