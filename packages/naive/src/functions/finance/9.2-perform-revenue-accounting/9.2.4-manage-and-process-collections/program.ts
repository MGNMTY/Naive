// finance 9.2.4 "Manage and process collections" (B15, EE-340). packages/naive/importers/generate-programs.ts wrote its
// skeleton from the element tree; its guards, checks, tasks and prompts are written here by pull request, as Strategy 1.1.1
// does.
//
// Nobody here writes to a customer and nobody gives up money. Naive finds what is overdue, opens each question with the
// steps the policy names, and a person answers. What only a person knows is asked of them: the plan both sides agreed, what
// was said in a meeting, and the rate and dates of a loan. Contracts and legal matters belong to other parts of the business,
// so finance asks for them. 9.2.4.1 and 9.2.4.5 are not built.

import { e9_2_4 } from "./element.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, changed, process, task, type Check, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { answer, workable } from "../business.ts";
import { notAsked, overtaken, raise, takeBack, update, type Asking } from "../../asks-for-records.ts";
import { lacksNothing, nobodyMade } from "../../records-of-a-run.ts";
import { ask, askAgain, notPut, type Inquiry } from "../../open-questions.ts";
import { agendaTask, callTask, heldTask, unheld, type Calling } from "../meetings.ts";
import * as step from "./9.2.4.2-analyze-delinquent-account-balances/next-step.ts";
import * as terms from "./9.2.4.3-correspond-negotiate-with-delinquent-accounts/new-terms.ts";
import * as meeting from "./9.2.4.4-discuss-account-resolution-with-internal-parties/overdue-meeting.ts";
import * as recovery from "./9.2.4.6-perform-recovery-workout/recovery.ts";
import * as broken from "./9.2.4.7-manage-default-accounts/broken-arrangement.ts";

/** What every prompt about a debt says, so that the reasons can be held against the records. */
const FACTS = "Write each amount with its currency, as digits with no separators, such as 1500 USD, and each day as it stands in the record. Never invent a reason why the customer is late, never predict what they will do, never state a number the records do not hold, and never say what the answer should be.";
/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  reasonsForNextStep: {
    id: "reasonsForNextStep",
    text: `A bill is overdue, and a person will choose what to do next about it. Read the bill, what is still owed on it, how many days late it is, the receipts and what the customer said last. Write the reasons that person should weigh, each one sentence with kind for, against or context. Say what is still owed and the day it was due. Quote what the customer said word for word, or say that nobody has looked at what they said. Keep what a meeting added to the reasons, when it is shown. ${FACTS}`,
  },
  reasonsForNewTerms: {
    id: "reasonsForNewTerms",
    text: `A late customer asks for more time or a discount, and a person will decide what they get beyond what the policy allows. Read the bill, what is still owed and since when, what was paid so far with each receipt, what the customer asks for and what the policy allows. Write the reasons that person should weigh, each one sentence with kind for, against or context. Say what is still owed and since which day, and what the customer has paid and when they last paid, or that no payment has stayed in the bank. ${FACTS}`,
  },
  reasonsAfterMeeting: {
    id: "reasonsAfterMeeting",
    text: `People who know the customer talked about this overdue account, and the question about it is still open. Read the reasons so far and what was said in the meeting. Answer with all the reasons: each earlier one word for word, and one more for each thing said about why the account is late, quoted word for word with who said it. Leave out the step agreed last, because it stands in the minutes. Say how much the policy lets the business give up without asking, when it names an amount, and replace an earlier reason that gives another amount for it. ${FACTS}`,
  },
  reasonsForDefault: {
    id: "reasonsForDefault",
    text: `A customer broke an arrangement to pay, and a person will choose between new terms, a lawyer or agency, settling for less, and giving up the debt. Read the bill, what is still owed, what was paid and when, the arrangement and where the signed copy is kept. Write the reasons that person should weigh, each one sentence with kind for, against or context. Say what is still owed and the last day it was to be paid by, what the customer has paid and when they last paid, or that no payment has stayed in the bank. Say where the signed copy is, or that it is missing and the proof is weaker. Give no legal advice. ${FACTS}`,
  },
  statePlan: { id: "statePlan", text: "Which days and amounts did both sides agree for this bill? Give each part with its day and its amount. Say no when nothing was agreed, or when it goes beyond what the policy allows, because that is another question." },
  sayWhatWasSaid: { id: "sayWhatWasSaid", text: "What was said in the meeting on overdue accounts? Write down each thing said, with when it was said, who said it and which bill it was about. For each bill, end with the next step, said by whoever takes it." },
  stateLoan: { id: "stateLoan", text: "Which interest rate a year did both sides agree, is it fixed or floating, and on which days is how much paid back? Say no when nothing was agreed yet." },
} as const;

const SETTLES = ["question", "options", "due", "decides", "candidates"] as const;
const stepAsking: Inquiry = { questions: step.questions, ids: "overdue-", reads: [Invoice, Payment], mayRead: [Interaction, Policy, JournalEntry], words: ["reasons"], settles: SETTLES };
const termsReads = [Invoice, Payment, Customer, Interaction] as const;
const termsAsking: Inquiry = { questions: terms.questions, ids: "terms-", reads: termsReads, mayRead: [Policy, JournalEntry], words: ["reasons"], settles: SETTLES };
const termsWanting: Asking = { from: terms.FROM, wants: terms.wants, types: [Contract], about: { [Contract.id]: [Invoice] }, reads: termsReads, mayRead: [Policy, JournalEntry] };
const calling: Calling = { plans: meeting.plans, ids: meeting.IDS, things: "accounts", asks: prompts.sayWhatWasSaid, reads: [Invoice, Payment], mayRead: [DecisionRecord, Policy, JournalEntry] };
const hearing: Inquiry = { questions: meeting.heard, ids: meeting.QUESTIONS, reads: [Invoice, Payment], mayRead: [Meeting, Policy, JournalEntry], words: ["reasons"] };
const recoveryReads = [DecisionRecord, Invoice, Payment, Customer] as const;
const recoveryWanting: Asking = { from: recovery.FROM, wants: recovery.wants, types: [Contract, LegalMatter], about: { [Contract.id]: [Invoice] }, reads: recoveryReads, mayRead: [FinancialInstrument, JournalEntry], over: recovery.isReplaced };
const brokenAsking: Inquiry = { questions: broken.questions, ids: "default-", reads: [Contract, Invoice, Payment], mayRead: [Policy, JournalEntry], words: ["reasons"], settles: SETTLES };

const places = (...types: readonly Parameters<typeof placeOf>[0][]): readonly string[] => types.map(placeOf);
const stepAsked: Check = {
  says: "every overdue bill has its next step asked for or chosen, with reasons that fit the records",
  reads: places(Invoice, Payment, JournalEntry, Interaction, Policy, DecisionRecord),
  check: (f) => answer(step.figures(f), { leftOut: [...step.overdue(f).blocked, ...step.pointless(f)], toDo: notPut(f, stepAsking) }),
};
const termsAgreed: Check = {
  says: "every late customer who asks for terms has their question open or answered, and a plan the policy allows is on the bill and asked to be signed",
  reads: places(...termsReads, JournalEntry, Policy, DecisionRecord, Request),
  check: (f) => answer(terms.figures(f), {
    leftOut: [...terms.talks(f).blocked, ...terms.unplanned(f).map((t) => `no plan is agreed yet for the invoice ${t.bill.id}`), ...overtaken(f, termsWanting)], toDo: [...notPut(f, termsAsking), ...notAsked(f, termsWanting)],
  }),
};
const accountsDiscussed: Check = {
  says: "the overdue accounts were talked over this week, and each open question about one says what was said",
  reads: places(Invoice, Payment, JournalEntry, Meeting, DecisionRecord, Policy),
  check: (f) => answer(meeting.figures(f), { toDo: [...unheld(calling, f), ...notPut(f, hearing)] }),
};
const choiceCarriedOut: Check = {
  says: "every debt whose route a person chose has its loan stated and its agreement or legal matter asked for",
  reads: places(...recoveryReads, FinancialInstrument, JournalEntry, Request),
  check: (f) => { const left = recovery.unsettled(f); return answer(recovery.figures(f), { leftOut: [...recovery.debts(f).blocked, ...left.leftOut, ...overtaken(f, recoveryWanting)], toDo: [...left.toDo, ...notAsked(f, recoveryWanting)] }); },
};
const defaultAsked: Check = {
  says: "every customer who broke an arrangement to pay has the question what to do open or answered",
  reads: places(Contract, Invoice, Payment, JournalEntry, Policy, DecisionRecord),
  check: (f) => answer(broken.figures(f), { leftOut: broken.defaults(f).blocked, toDo: notPut(f, brokenAsking) }),
};

export const program = process(e9_2_4, {
  title: "Manage and process collections",
  // One try, because what is missing after a pass is a person's: a due day, whose payment it is, or what was agreed.
  maxTries: 1,
  activities: {
    "9.2.4.1": activity({
      title: "Establish policies for delinquent accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.4.2": activity({
      title: "Analyze delinquent account balances",
      entry: workable("the bills say when they are due, and the receipts that may have paid the late ones name their bill", [Invoice, Payment], step.overdue),
      exit: stepAsked,
      tasks: {
        "9.2.4.2.N1": ask(stepAsking, "Open the question what to do next about an overdue bill", prompts.reasonsForNextStep),
        "9.2.4.2.N2": askAgain(stepAsking, "Bring an open question about an overdue bill up to date", prompts.reasonsForNextStep),
      },
    }),
    "9.2.4.3": activity({
      title: "Correspond/Negotiate with delinquent accounts",
      entry: workable("a late customer said what they ask for, the party behind them is known and the bill is not in dispute", termsReads, terms.talks),
      exit: termsAgreed,
      tasks: {
        "9.2.4.3.N1": ask(termsAsking, "Open the question what the customer gets beyond the policy", prompts.reasonsForNewTerms),
        "9.2.4.3.N2": askAgain(termsAsking, "Bring an open question about terms up to date", prompts.reasonsForNewTerms),
        "9.2.4.3.N3": task.person({
          title: "State the plan both sides agreed", act: modify(Invoice, ["installments"]), reads: termsReads, mayRead: [Policy, JournalEntry, Request], asks: prompts.statePlan,
          fill: ["installments"], confirm: () => ({}), only: (r, f) => terms.unplanned(f).some((t) => t.bill.id === r.id), shows: terms.showPlan, refuses: terms.refusePlan,
        }),
        "9.2.4.3.N4": raise(termsWanting, "Ask for the agreed terms to be written up and signed"),
        "9.2.4.3.N5": update(termsWanting, "Bring the request for signed terms up to date"),
      },
    }),
    "9.2.4.4": activity({
      title: "Discuss account resolution with internal parties",
      entry: lacksNothing("it is known what was billed and what was paid", [Invoice, Payment], (f) => nobodyMade(f, Invoice, Payment)),
      exit: accountsDiscussed,
      tasks: {
        "9.2.4.4.N1": callTask(calling, "Call the meeting on overdue accounts"),
        "9.2.4.4.N2": agendaTask(calling, "Keep the agenda in step with what is overdue"),
        "9.2.4.4.N3": heldTask(calling, "Say what was said in the meeting"),
        "9.2.4.4.N4": askAgain(hearing, "Put what was said into the reasons of the open questions", prompts.reasonsAfterMeeting),
      },
    }),
    "9.2.4.5": activity({
      title: "Process adjustments/write off balances",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.4.6": activity({
      title: "Perform recovery workout",
      entry: workable("a person chose what to do about a debt in default, and it is clear who owes it and how much", recoveryReads, recovery.debts),
      exit: choiceCarriedOut,
      tasks: {
        "9.2.4.6.N1": task.code.compute({ title: "Propose the loan that replaces the bill", act: create(FinancialInstrument, "id", { ids: [recovery.LOANS] }), reads: recoveryReads, mayRead: [FinancialInstrument, JournalEntry], compute: recovery.toPropose }),
        "9.2.4.6.N2": task.code.compute({ title: "Correct a proposed loan, or retire it when a lawyer takes over", act: modify(FinancialInstrument, ["principal", "status"], { ids: [recovery.LOANS] }), reads: recoveryReads, mayRead: [FinancialInstrument, JournalEntry, Request], compute: recovery.toCorrect }),
        "9.2.4.6.N3": task.person({
          title: "State the terms of the loan", act: modify(FinancialInstrument, ["rate_percent", "rate_basis", "payment_schedule", "maturity_date"], { ids: [recovery.LOANS] }), reads: recoveryReads, mayRead: [FinancialInstrument, JournalEntry, Request],
          asks: prompts.stateLoan, fill: ["rate_percent", "rate_basis", "payment_schedule"], only: recovery.lacksTerms, shows: recovery.showLoan, refuses: recovery.refuseTerms, confirm: (r) => ({ ...recovery.maturity(r) }),
        }),
        "9.2.4.6.N4": raise(recoveryWanting, "Ask for the agreement or the legal matter"),
        "9.2.4.6.N5": update(recoveryWanting, "Bring the request up to date"),
        "9.2.4.6.N6": takeBack(recoveryWanting, "Withdraw the agreement a lawyer replaces"),
      },
    }),
    "9.2.4.7": activity({
      title: "Manage default accounts",
      entry: workable("the arrangement behind a late bill is on record, and the bill is neither in dispute nor paid by a receipt that names none", [Contract, Invoice, Payment], broken.defaults),
      exit: defaultAsked,
      tasks: {
        "9.2.4.7.N1": ask(brokenAsking, "Open the question what to do about a broken arrangement", prompts.reasonsForDefault),
        "9.2.4.7.N2": askAgain(brokenAsking, "Bring an open question about a broken arrangement up to date", prompts.reasonsForDefault),
      },
    }),
  },
  // The clock, because a bill falls overdue with the day, and a person's answer on a debt, which the recovery acts on at once.
  triggers: [{ kind: "schedule", every: "daily" }, changed(DecisionRecord, ["answer"], { ids: ["overdue-", "terms-", "default-"] })],
});
