// finance 9.2.1 "Process customer credit" (B15, EE-340). packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree; its guards, checks, tasks and prompts are written here by pull request, as Strategy 1.1.1 does.
//
// Nobody here gives credit. Naive opens the question, with the choices the policy leaves and the reasons for each, and a
// person answers it. Once they have, finance asks marketing and sales, who keep the customer record, to stop or restore
// the credit. What a customer owes is worked out afresh each time and is never stored. 9.2.1.1 is not built.

import { e9_2_1 } from "./element.ts";
import { activity, process, type Check, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { E9_1_1 } from "../../handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { answer, workable } from "../business.ts";
import { notAsked, overtaken, raise, update, type Asking } from "../../asks-for-records.ts";
import { ask, askAgain, notPut, type Inquiry } from "../../open-questions.ts";
import * as newCredit from "./9.2.1.2-analyze-approve-new-account-applications/new-credit.ts";
import * as history from "./9.2.1.3-analyze-credit-scoring-history/payment-history.ts";
import * as toCome from "./9.2.1.4-forecast-credit-scoring-requirement/checks-to-come.ts";
import * as review from "./9.2.1.5-review-existing-accounts/credit-review.ts";
import * as report from "./9.2.1.6-produce-credit-collection-reports/collections-report.ts";
import * as change from "./9.2.1.7-reinstate-or-suspend-accounts-based-on-credit-policies/credit-request.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  reasonsForNewCredit: {
    id: "reasonsForNewCredit",
    text: "A new customer wants to buy and pay later, and a person will decide how much credit they get. Read the sale, who the buyer is and the credit policy. Write the reasons that person should weigh, each one sentence with kind for, against or context. Name the buyer by the registered name and give every registration number exactly as the record has it. When the sale is above what the policy allows without asking, say so with the amount in digits. Say when no credit policy is approved. Never invent a reference, a rating or a payment history, never say what the answer should be, and never state a number the records do not hold.",
  },
  reasonsForReview: {
    id: "reasonsForReview",
    text: "A person will decide whether this customer's credit stays, rises, falls or stops. Read the bills, with what is still owed on each and how many days late it is, the payments, the earlier decision, what the customer said last and the policy's rules. Write the reasons the person should weigh, each one sentence with kind for, against or context. Name every late bill with what is still owed on it and its currency, as digits with no separators, such as 1500 USD, and the day it was due. When no bill is late, give the day the next one is due. Quote what the customer said word for word. Hold the facts against each policy rule you are given and keep its number of days or amount. Repeat any number the earlier decision's reasons rest on. Say so when nobody has asked the customer, or when a bill names no due day, and never call such a bill late. Never guess why the customer is late, never predict what they will do, and never say what the answer should be.",
  },
} as const;

const SETTLES = ["question", "options", "due", "decides", "candidates"] as const;
const newCreditAsking: Inquiry = { questions: newCredit.questions, ids: "credit-", reads: [Opportunity, Party], mayRead: [Policy], words: ["reasons"], settles: SETTLES };
const reviewAsking: Inquiry = { questions: review.questions, ids: "credit-review-", reads: [Invoice, Payment], mayRead: [Interaction, Policy], words: ["reasons"], settles: SETTLES };
const creditWanting: Asking = { from: change.FROM, wants: change.wants, types: [Customer], reads: [DecisionRecord, Customer, Invoice, Payment], mayRead: [] };

const places = (...types: readonly Parameters<typeof placeOf>[0][]): readonly string[] => types.map(placeOf);
const newCreditAsked: Check = {
  says: "every sale to a new customer has its credit question open or answered, with reasons that fit the records",
  reads: places(Opportunity, Party, Policy, DecisionRecord),
  check: (f) => answer(newCredit.figures(f), { leftOut: [...newCredit.sales(f).blocked, ...newCredit.pointless(f)], toDo: notPut(f, newCreditAsking) }),
};
const reviewAsked: Check = {
  says: "every customer who buys on credit has this month's review open or answered, with reasons that fit the records",
  reads: places(Invoice, Payment, DecisionRecord, Interaction, Policy),
  check: (f) => answer(review.figures(f), { leftOut: review.accounts(f).blocked, toDo: notPut(f, reviewAsking) }),
};
const changeAsked: Check = {
  says: "every decision to stop or restore a customer's credit has been asked of whoever keeps the customer record",
  reads: places(DecisionRecord, Customer, Invoice, Payment, Request),
  check: (f) => answer(change.figures(f), { leftOut: [...change.changes(f).blocked, ...change.pointless(f), ...overtaken(f, creditWanting)], toDo: notAsked(f, creditWanting) }),
};

export const program = process(e9_2_1, {
  title: "Process customer credit",
  // One try, because what is missing after a pass is a person's: an amount, a registered name, or whose payment it is.
  maxTries: 1,
  activities: {
    "9.2.1.1": activity({
      title: "Establish credit policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.1.2": activity({
      title: "Analyze/Approve new account applications",
      entry: workable("a sale to a new customer has an amount, and the buyer's registered name is known", [Opportunity, Party], newCredit.sales),
      exit: newCreditAsked,
      tasks: {
        "9.2.1.2.N1": ask(newCreditAsking, "Open the question how much credit a new customer gets", prompts.reasonsForNewCredit),
        "9.2.1.2.N2": askAgain(newCreditAsking, "Bring an open credit question up to date", prompts.reasonsForNewCredit),
      },
    }),
    "9.2.1.3": activity({
      title: "Analyze credit scoring history",
      entry: workable("the receipts are there, without which every bill would look unpaid", [Payment], () => ({ ready: [], blocked: [] })),
      exit: { says: "the payment history is worked out", reads: places(Invoice, Payment), check: (f) => answer(history.figures(f), { leftOut: history.leftOut(f) }) },
      tasks: {},
    }),
    "9.2.1.4": activity({
      title: "Forecast credit scoring requirement",
      entry: workable("the open sales and an approved credit policy are there", [Opportunity, Policy], toCome.rules),
      exit: { says: "the credit checks to come are counted", reads: places(Opportunity, Policy), check: (f) => answer(toCome.figures(f)) },
      tasks: {},
    }),
    "9.2.1.5": activity({
      title: "Review existing accounts",
      entry: workable("the bills are there, and the receipts that may have paid the late ones name their bill", [Invoice, Payment], review.accounts),
      exit: reviewAsked,
      tasks: {
        "9.2.1.5.N1": ask(reviewAsking, "Open the question what credit a customer should have from now on", prompts.reasonsForReview),
        "9.2.1.5.N2": askAgain(reviewAsking, "Bring an open credit review up to date", prompts.reasonsForReview),
      },
    }),
    "9.2.1.6": activity({
      title: "Produce credit/collection reports",
      entry: workable("the bills and the receipts are there", [Invoice, Payment], () => ({ ready: [], blocked: [] })),
      exit: { says: "the report for the last full month is worked out", reads: places(Invoice, Payment, DecisionRecord, JournalEntry, LegalMatter, Customer), check: (f) => answer(report.figures(f)) },
      tasks: {},
    }),
    "9.2.1.7": activity({
      title: "Reinstate or suspend accounts based on credit policies",
      entry: workable("a person decided to stop or restore a customer's credit, and it is clear who the customer is and what they have not paid", [DecisionRecord, Customer, Invoice, Payment], change.changes),
      exit: changeAsked,
      tasks: {
        "9.2.1.7.N1": raise(creditWanting, "Ask for the credit to be stopped or restored"),
        "9.2.1.7.N2": update(creditWanting, "Bring the request up to date"),
      },
    }),
  },
  // A schedule and no record trigger, which is a true cycle and no matter of order: this process and Strategy 1.1.4 each read the
  // requests the other writes, so each would start the other (check-programs, B15 AE-1). An answer about credit waits a week at most.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
});
