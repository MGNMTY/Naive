// finance 9.7.4 "Manage debt and investment". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_4 } from "./element.ts";
import { foreignCurrencyRule } from "./9.7.4.6-process-and-oversee-foreign-currency-transactions/foreign-currency.ts";
import { create, modify, modifyRaised, placeOf } from "../../../../engine/program/acts.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { askForRecord, correctRequest, FIRM, firmsEntry, firmsExit, refuseReasons, toAsk, toAskAgain } from "./9.7.4.2-manage-financial-intermediary-relationships/firms.ts";
import { liquidityEntry, liquidityExit } from "./9.7.4.3-manage-liquidity/liquidity.ts";
import { exposureEntry, exposureExit } from "./9.7.4.4-manage-issuer-exposure/issuer-exposure.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Investor } from "../../../../records/types/investor.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Raise } from "../../../../records/types/raise.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  weighFirm: {
    id: "weighFirm",
    text: "The founder has to choose whether the business uses this bank or broker. Read the firm, what it is wanted for and the rules on whom the business may deal with. Write the reasons, each a claim with kind for, against or context. Say who the firm is by its legal name and the number it is registered under, as they are written. Write one claim for each rule, quoting the rule word for word, with kind context. Add a claim for or against only when what is shown bears it out. Never say that a licence was checked, never say what to choose, and never make up a number, a price or anything about the firm that is not shown.",
  },
  weighFirmAgain: {
    id: "weighFirmAgain",
    text: "The question whether the business uses this bank or broker is still open, and the firm's details, what it is wanted for or the rules have changed. Write its reasons again, whole, from what is shown now. Say who the firm is by its legal name and the number it is registered under, as they are written, and write one claim for each rule, quoting the rule word for word, with kind context. Leave out anything that is no longer shown. Never say that a licence was checked, never say what to choose, and never make up a number, a price or anything about the firm that is not shown.",
  },
} as const;

export const program = process(e9_7_4, {
  title: "Manage debt and investment",
  activities: {
    "9.7.4.1": activity({
      title: "Establish investment policy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.4.2": activity({
      title: "Manage financial intermediary relationships",
      entry: firmsEntry,
      exit: { says: "the founder is asked about every bank or broker a raise names, and its record is asked for", reads: [Party, Partner, Investor, Raise, Policy, Request, DecisionRecord].map(placeOf), check: firmsExit },
      tasks: {
        "9.7.4.2.N1": task.worker.generate({ title: "Ask the founder about each firm", act: create(DecisionRecord, "id", { ids: [FIRM] }), reads: [Party, Raise], mayRead: [Investor, Policy], fills: ["reasons"], prompt: prompts.weighFirm, each: toAsk, refuse: refuseReasons }),
        "9.7.4.2.N2": task.worker.generate({ title: "Bring an open question up to date", act: modify(DecisionRecord, ["question", "options", "reasons"], { ids: [FIRM] }), reads: [Party, Raise], mayRead: [Investor, Policy], fills: ["reasons"], prompt: prompts.weighFirmAgain, each: toAskAgain, refuse: refuseReasons }),
        "9.7.4.2.N3": task.code.compute({ title: "Ask for the firm to be put on record as proposed", act: create(Request), reads: [Party, Raise], mayRead: [Investor, Partner], compute: askForRecord }),
        "9.7.4.2.N4": task.code.compute({ title: "Bring that request up to date", act: modifyRaised(Request, ["about", "basis"]), reads: [Party, Raise], mayRead: [Investor, Partner], compute: correctRequest }),
      },
    }),
    "9.7.4.3": activity({
      title: "Manage liquidity",
      entry: liquidityEntry,
      exit: { says: "the cash that could be reached, the credit still free and the distance to the least to keep are said", reads: [MoneySummary, FinancialInstrument, JournalEntry, Forecast, Policy].map(placeOf), check: liquidityExit },
      // Nothing is stored, because the figures follow from the balance, the holdings and the books.
      tasks: {},
    }),
    "9.7.4.4": activity({
      title: "Manage issuer exposure",
      entry: exposureEntry,
      exit: { says: "what rests with each borrower, its share and its distance to the limit are said", reads: [FinancialInstrument, Policy, PolicyException].map(placeOf), check: exposureExit },
      // Nothing is stored, because the figures follow from the holdings and the policy.
      tasks: {},
    }),
    "9.7.4.5": activity({
      title: "Process and oversee debt and investment transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.4.6": activity({
      title: "Process and oversee foreign currency transactions",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(foreignCurrencyRule)],
      tasks: {},
    }),
    "9.7.4.7": activity({
      title: "Produce debt and investment accounting transaction reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.4.8": activity({
      title: "Process and oversee interest rate transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // One try, because the model already gets three drafts in a pass and a second pass would ask it the same thing.
  maxTries: 1,
  // A schedule and no record trigger: what it reads is written all over the business, so a start on a record would put it
  // beside other writers of one record type with no order between them (check-programs.ts, AE-3).
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  // external-relationships/weekly-raise-review moved here (MAPPING_37), but its raises are external-relationships'
  // records, outside finance's write reach, so they stay with that function's programs and are not carried.
  writes: [MoneyAccount, MoneySummary],
});
