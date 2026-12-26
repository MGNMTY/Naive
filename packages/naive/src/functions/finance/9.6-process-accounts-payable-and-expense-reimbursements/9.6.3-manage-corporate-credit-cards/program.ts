// finance 9.6.3 "Manage corporate credit cards". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_6_3 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { metWith } from "../../figures-and-words.ts";
import { ask, askAgain, notPut, type Inquiry } from "../../open-questions.ts";
import { lacksNothing, nobodyMade, whileNoneIsReady } from "../../records-of-a-run.ts";
import { cardQuestions, cardsAsked, creditLeftIfGranted, noLimitWritten, nothingAsked } from "./card-requests.ts";

const REASONS = [
  "You are given a person, the company card asked for them, the business's rules on cards, and what the business already pays for the same thing.",
  "Write two or three reasons a founder can check, each for, against or context. One says what the person's role is and what such spending costs in a month now. Where no such charge is on record, say that past spending was not checked; where it is paid by use, say that what it costs in a month is not known. Where there are rules, one says what they ask of a cardholder and, when the limit asked for is above the most they allow without asking, says both amounts.",
  "Say everything under \"must say\" word for word, and cite only the files you were given, each beside the reason it was read for. Never write another amount, never judge the person, and never say which answer to choose.",
];
/** What a model is told, by what it is for. */
export const prompts = {
  askForCard: { id: "company-card", text: ["Give the reasons for and against a company card somebody asked for, so that a person can decide.", ...REASONS].join("\n") },
  askAgain: { id: "company-card-again", text: ["This open question about a company card no longer says what the records say. Bring its reasons up to date. Keep every word that still holds, and change only what does not.", ...REASONS].join("\n") },
};

const NEEDS = [People, FinancialInstrument] as const, READS = [...NEEDS, Policy, SpendRegister] as const;

const grants: Inquiry = { ids: "card-", reads: NEEDS, mayRead: [Policy, SpendRegister], words: ["reasons"], settles: ["question", "options"], questions: cardQuestions };

export const program = process(e9_6_3, {
  title: "Manage corporate credit cards",
  activities: {
    "9.6.3.1": activity({
      title: "Establish corporate credit card policies and approval limits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.3.2": activity({
      title: "Process corporate credit card requests",
      entry: lacksNothing("it is known who asks for a card, and every card has its limit written", NEEDS, (f) => {
        const none = [...nobodyMade(f, ...NEEDS), ...noLimitWritten(f)];
        return none.length ? none : nothingAsked(f) ? [] : whileNoneIsReady(cardsAsked(f), "nobody asked for a card");
      }),
      exit: {
        says: "a person is asked about every card somebody asked for", reads: [...READS, DecisionRecord].map(placeOf),
        check: (f) => { const left = notPut(f, grants); return left.length ? { ok: false, why: left.join("; ") } : metWith({ "Card credit left if this card is granted": creditLeftIfGranted(f) }, cardsAsked(f).waits, "nothing is left to work out"); },
      },
      tasks: {
        "9.6.3.2.N1": ask(grants, "Ask whether a card is granted", prompts.askForCard),
        "9.6.3.2.N2": askAgain(grants, "Ask whether a card is granted, as it now stands", prompts.askAgain),
      },
    }),
    "9.6.3.3": activity({
      title: "Order corporate credit cards",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.3.4": activity({
      title: "Manage corporate credit card accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.3.5": activity({
      title: "Approve/Change credit limits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.3.6": activity({
      title: "Cancel/Deactivate credit card",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // A schedule and no record trigger: this process, 9.10.2 and 9.11.9 are all to write the money accounts, with no order between them,
  // so one record may not start two of them (check-programs, B15 AE-3). Daily, so nobody waits long for a card.
  triggers: [{ kind: "schedule", every: "daily" }],
  requires: { meetings: [E9_1_1] },
  writes: [MoneyAccount],
});
