// finance 9.10.3 "Monitor currency exposure/hedge currency". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// APQC names no activity under this process, so it has one of our own, N1: work the position out and ask about cover.

import { e9_10_3 } from "./element.ts";
import { accountsLack, cashHeld, costOfABadMove, coverQuestions, flows, hasOneCurrency, openPositions, positions, reasonsWithKinds } from "./currency-position.ts";
import { measureTheExposureRule } from "./measure-the-exposure.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, process } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { metWith } from "../../figures-and-words.ts";
import { ask, askAgain, notPut, type Inquiry } from "../../open-questions.ts";
import { lacksNothing, nobodyMade } from "../../records-of-a-run.ts";

const REASONS = [
  "You are given what the business has open in one currency, worked out by code: what it is worth, the rate, the bills behind it, the cover in place, what the policy allows, and what is only expected.",
  "Write one short reason for each of these that is there. What is open, at which rate, and how that compares with the most the policy allows, or that no policy says how much may be open: cite the bills. Each deal in place and the rate it fixes, against the rate today: cite the deal. What is expected and that it is not counted, or why nothing is: cite the rate.",
  "Say everything under \"must say\" word for word. Never write another amount or rate, never say where a rate will go, and never say which answer to choose. Cite only the files you were given.",
];
/** What a model is told, by what it is for. */
export const prompts = {
  askForCover: { id: "currency-cover", text: ["Give the reasons a person needs to choose how much of the money open in another currency to cover.", ...REASONS].join("\n") },
  askAgain: { id: "currency-cover-again", text: ["This open question about cover no longer says what the records say. Bring its reasons up to date. Keep every word that still holds, and change only what does not.", ...REASONS].join("\n") },
};

const NEEDS = [Invoice, Payment, LedgerAccount, JournalEntry, ExchangeRate, FinancialInstrument] as const, READS = [...NEEDS, Forecast, Policy] as const;

const cover: Inquiry = {
  ids: "cover-", reads: NEEDS, mayRead: [Forecast, Policy], words: ["reasons"], settles: ["question", "options", "due"],
  questions: (f) => (hasOneCurrency(f) ? [] : coverQuestions(f)), finish: (_q, d, f) => ({ reasons: reasonsWithKinds(f, d) }),
};

export const program = process(e9_10_3, {
  title: "Monitor currency exposure/hedge currency",
  activities: {
    "9.10.3.N1": activity({
      title: "Work out what is open in each currency and ask about cover",
      entry: lacksNothing("the bills, payments, cash, rates and cover in each currency are known", NEEDS, (f) => {
        if (hasOneCurrency(f)) return [];
        const none = [...nobodyMade(f, ...NEEDS), ...accountsLack(f)], { ready, waits } = positions(f);
        return none.length ? none : ready.length ? [] : waits;
      }),
      exit: {
        says: "a person is asked about every currency with more open than the policy allows", reads: [...READS, DecisionRecord].map(placeOf),
        check: (f) => {
          if (hasOneCurrency(f)) return { ok: true, why: "every amount on record is in one currency, so nothing is open in another" };
          const { ready, waits } = positions(f), left = notPut(f, cover);
          return left.length ? { ok: false, why: left.join("; ") } : metWith({
            "What is due to come in and go out in each currency, and when": flows(f), "The cash held in each currency": cashHeld(f),
            "The position left open after cover, in the business's own currency": openPositions(ready), "What a bad move in the rate would cost": costOfABadMove(f, ready),
          }, waits);
        },
      },
      tasks: {
        "9.10.3.N1.N1": ask(cover, "Ask how much of an open currency to cover", prompts.askForCover),
        "9.10.3.N1.N2": askAgain(cover, "Ask how much of an open currency to cover, as it now stands", prompts.askAgain),
      },
    }),
  },
  unplaced: [measureTheExposureRule],
  // A schedule and no record trigger: this process and 9.4.2 both change decisions, with no order between them, so one record may not
  // start both (check-programs, B15 AE-3). Weekly: rates move every day, and the founder is asked once.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [],
});
