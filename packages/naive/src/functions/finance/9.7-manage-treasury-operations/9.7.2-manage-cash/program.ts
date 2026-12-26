// finance 9.7.2 "Manage cash". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_2 } from "./element.ts";
import { create, modify, modifyRaised, placeOf } from "../../../../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { CASH, refuseReasons as refuseTiming, timingEntry, timingExit, toAsk as timingToAsk, toAskAgain as timingToAskAgain, withChoices } from "./9.7.2.5-manage-cash-flows/cash-timing.ts";
import { askForTalk, correctTalk, FEES, feesEntry, feesExit, isMarked, markBills, refuseReasons as refuseFees, showFaults, toAsk as feesToAsk, toAskAgain as feesToAskAgain } from "./9.7.2.8-analyze-negotiate-resolve-and-confirm-bank-fees/bank-fees.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Quote } from "../../../../records/types/quote.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  weighCashTiming: {
    id: "weighCashTiming",
    text: "Cash is about to run short, and the founder has to choose what moves. Read the shortfall, the choices, the bills, the duties, the credit lines and the policy. In candidates, write one entry for each choice under its own id, with only why: one sentence on what makes it possible, such as the terms of the bill, and what it costs. In reasons, write claims with kind for, against or context. Write one for each duty, with its title and its due date as they are written and whether it may be late: not-curable means it may not. Write one for each credit line, with its rate as the number and the word percent, and one for each least amount of cash to keep, as it is written. Use only the numbers shown and work out none. Never say which choice to take, and never make up a bill, a date, an amount or what a customer would do.",
  },
  weighCashTimingAgain: {
    id: "weighCashTimingAgain",
    text: "The question of what should move to cover a shortfall of cash is still open, and what it rests on has changed. Write its candidates and reasons again, whole, from what is shown now. In candidates, one entry for each choice under its own id, with only why: one sentence on what makes it possible and what it costs. In reasons, one claim with kind for, against or context for each duty, with its title, its due date and whether it may be late, for each credit line, with its rate as the number and the word percent, and for each least amount of cash to keep, as it is written. Use only the numbers shown and work out none. Never say which choice to take, and never make up a bill, a date, an amount or what a customer would do.",
  },
  weighBankFees: {
    id: "weighBankFees",
    text: "The bank sent a bill for its services, and the founder has to choose whether to accept it, change what the business uses, or move to another bank. Read the charges, the prices agreed and what is wrong. Write the reasons, each a claim with kind for, against or context. Write one for each thing that is wrong, quoting it word for word, with kind against. Add another only when the charges shown bear it out, such as a service that makes up most of the bill. Use only the numbers shown and work out none. Never say what to choose, and never make up a fee, a price at another bank or anything the bank said.",
  },
  weighBankFeesAgain: {
    id: "weighBankFeesAgain",
    text: "The question whether to accept a bank's fees is still open, and the bill, the prices agreed or the payments counted have changed. Write its reasons again, whole, from what is shown now. Write one claim for each thing that is wrong, quoting it word for word, with kind against, and leave out what is no longer wrong. When nothing is wrong any more, say so in one claim with kind for. Use only the numbers shown and work out none. Never say what to choose, and never make up a fee, a price at another bank or anything the bank said.",
  },
  agreeToFaults: {
    id: "agreeToFaults",
    text: "These charges on the bank's bill do not match what was agreed or what was really done. Say yes to write them on the bill as what is wrong with it, or no to leave the bill as it is. Nothing is paid or sent either way.",
  },
} as const;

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
      entry: timingEntry,
      exit: { says: "when cash runs short, an open question says by how much, what could move and why", reads: [MoneySummary, Forecast, Invoice, Payment, Obligation, Policy, FinancialInstrument, DecisionRecord].map(placeOf), check: timingExit },
      tasks: {
        "9.7.2.5.N1": task.worker.generate({ title: "Ask what should move", act: create(DecisionRecord, "id", { ids: [CASH] }), reads: [MoneySummary, Invoice, Payment, Obligation], mayRead: [Forecast, Policy, FinancialInstrument], fills: ["candidates", "reasons"], prompt: prompts.weighCashTiming, each: timingToAsk, refuse: refuseTiming, finish: withChoices }),
        "9.7.2.5.N2": task.worker.generate({ title: "Bring an open question up to date", act: modify(DecisionRecord, ["question", "candidates", "outcomes", "reasons"], { ids: [CASH] }), reads: [MoneySummary, Invoice, Payment, Obligation], mayRead: [Forecast, Policy, FinancialInstrument], fills: ["candidates", "reasons"], prompt: prompts.weighCashTimingAgain, each: timingToAskAgain, refuse: refuseTiming, finish: withChoices }),
      },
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
      entry: feesEntry,
      exit: { says: "every fee bill still to be settled says what is wrong with it, and where something is, the talk with the bank is asked for and the founder is asked what to do", reads: [MoneyAccount, Invoice, Quote, Payment, Request, DecisionRecord].map(placeOf), check: feesExit },
      tasks: {
        "9.7.2.8.N1": task.code.compute({ title: "Ask for the talk with the bank to be put on record", act: create(Request), reads: [Invoice, MoneyAccount], mayRead: [Quote, Payment], compute: askForTalk }),
        "9.7.2.8.N2": task.code.compute({ title: "Bring that request up to date", act: modifyRaised(Request, ["about"]), reads: [Invoice, MoneyAccount], mayRead: [Quote, Payment], compute: correctTalk }),
        "9.7.2.8.N3": task.worker.generate({ title: "Ask the founder about the fees", act: create(DecisionRecord, "id", { ids: [FEES] }), reads: [Invoice, MoneyAccount], mayRead: [Quote, Payment], fills: ["reasons"], prompt: prompts.weighBankFees, each: feesToAsk, refuse: refuseFees }),
        "9.7.2.8.N4": task.worker.generate({ title: "Bring that question up to date", act: modify(DecisionRecord, ["question", "reasons"], { ids: [FEES] }), reads: [Invoice, MoneyAccount], mayRead: [Quote, Payment], fills: ["reasons"], prompt: prompts.weighBankFeesAgain, each: feesToAskAgain, refuse: refuseFees }),
        // Last, because a change to a live bill waits for a person's yes, and what comes after it would wait too.
        "9.7.2.8.N5": task.code.compute({ title: "Write what is wrong on the bill", act: modify(Invoice, ["exceptions"]), reads: [Invoice, MoneyAccount], mayRead: [Quote, Payment], compute: markBills }),
        "9.7.2.8.N6": task.person({ title: "Agree to what is wrong on the bill", act: modify(Invoice, ["exceptions"]), reads: [Invoice, MoneyAccount], mayRead: [Quote, Payment], asks: prompts.agreeToFaults, confirm: {}, only: isMarked, shows: showFaults }),
      },
    }),
  },
  // One try, because what is left after a pass is a person's: their yes to a change to a bill.
  maxTries: 1,
  // A schedule and no record trigger: what it reads is written all over the business, so a start on a record would put it
  // beside other writers of one record type with no order between them (check-programs.ts, AE-3).
  triggers: [{ kind: "schedule", every: "daily" }],
  requires: { meetings: [E9_1_1] },
  writes: [Budget, SpendRegister, MoneyAccount, MoneySummary],
});
