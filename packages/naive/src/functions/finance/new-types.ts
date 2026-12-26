// The record types Finance's documents need and main does not have: a proposal, not agreed yet, and read by no
// generator. Twenty were drafted for Finance on 2026-12-23. Each is held here to one rule: a record is a fact the business
// asserts, never a document, a section of one, or a figure worked out from other records.
//
//   FACTS         the 11 that pass, and why each is a fact. new-record-types.json holds their fields, their class, who writes
//                 them and the contents of document-contents.json each one settles
//   FIELDS        the 5 drafts that a field on a record type of main replaces, so no new type is needed
//   WORKED_OUT    the draft, and the parts of drafts, that code works out, so nothing stores them
//   CHOICES       the 2 where both answers work, so a person picks. Nothing here picks
//   ELSEWHERE     types our documents wait for that another function's draft owns. The twentieth draft folds into one of them
//
// new-types-test.ts holds this page to the register and the record schemas, and fails for each type until it is agreed and built.

/** Why each type is a fact, and the type on main that comes nearest with a field it would need and does not have. */
export type Fact = { readonly fact: string; readonly near: { readonly type: string; readonly lacks: string } };

export const FACTS: Readonly<Record<string, Fact>> = {
  "credit-review": { fact: "what somebody found about one party's credit on one day, from which reports, and what they advised", near: { type: "trade-screening", lacks: "reports" } },
  "payment-application": { fact: "which bills one sum was laid against, and how much of it went to each", near: { type: "payment", lacks: "applied" } },
  "account-reconciliation": { fact: "that one account was compared with the bank, a count or another company's books on one day, by whom, and why they differed", near: { type: "control-test", lacks: "differences" } },
  "payee-account-check": { fact: "that a payee's new bank details were confirmed with a contact already known, by whom, and with what answer", near: { type: "trade-screening", lacks: "called_back" } },
  "variance-explanation": { fact: "why a figure is off the plan, in the words of whoever answers for it, and what changes because of it", near: { type: "corrective-action", lacks: "against" } },
  "pay-deduction": { fact: "one standing order to hold back pay, what allows it and until when, as the payroll system holds it", near: { type: "pay-run", lacks: "lines[].items[].allowed_by" } },
  "withholding-statement": { fact: "what one employee stated about their own tax, and the first pay it counts for, as the payroll system holds it", near: { type: "pay-run", lacks: "lines[].stated" } },
  "group-company": { fact: "that one company counts in the group's accounts, from which day, why, and the share others own", near: { type: "party", lacks: "included_because" } },
  "hedge-designation": { fact: "that one trade was named as the cover for one item on the day it was made, and how each later test came out", near: { type: "financial-instrument", lacks: "designated_on" } },
  "market-rate": { fact: "one price of money for one length of time on one day, as its published source gave it", near: { type: "exchange-rate", lacks: "tenor" } },
  "origin-certificate": { fact: "that a named party certified where goods come from, under which rule, and for which shipments", near: { type: "customs-declaration", lacks: "goods[].rule_met" } },
};

/** A draft whose contents a field on a record type of main settles. new-record-types.json lists each content and its field. */
export const FIELDS: Readonly<Record<string, { readonly instead: string; readonly why: string }>> = {
  "collection-case": {
    instead: "invoices on interaction, which Marketing and Sales owns",
    why: "Each letter and call is already an interaction and only cannot name the bill it is about. What was agreed is on the bill, the choice is a decision, and what a customer can pay is a credit review.",
  },
  "cost-driver": {
    instead: "a metric for the count and its unit, and the evidence on the ledger account",
    why: "A driver is a measure with a unit, which is what a metric is. The ledger account already names its driver.",
  },
  "critical-activity": {
    instead: "why a cost is kept, on spend-register",
    why: "The documents ask only whether a cost may be cut and why. A continuity plan already holds what the business cannot stop doing.",
  },
  "bank-deposit": {
    instead: "the day it came in and the bank's batch, on payment",
    why: "A deposit is the payments the bank counted as one line, so each payment names that line.",
  },
  "payment-batch": {
    instead: "the bank's batch, on payment",
    why: "It is the same fact for money going out. Who made and who released a payment is on the payment's own history.",
  },
};

export const WORKED_OUT: Readonly<Record<string, string>> = {
  "deferred-tax-item": "the gap is the books' figure less the tax figure, and a loss not yet used follows from the returns. A tax rate already passed for a later year is a fact, and belongs on tax-registration",
  "credit-review.owed": "the most a customer owed follows from the bills and payments",
  "payment-application.difference.amount": "it is the sum that came less what was laid out",
  "payment-application.unplaced.amount": "it is the sum that came less what was laid out",
  "variance-explanation.difference": "it is the actual figure less the planned one",
  "asset-book-record.changes.amount": "it is on the journal entry, once a line of the entry names its asset",
};

export const CHOICES: Readonly<Record<string, { readonly question: string; readonly either: string; readonly or: string }>> = {
  "asset-book-record": {
    question: "Where is it kept how an asset's cost is spread, for the books and for tax?",
    either: "On the asset itself, which Assets keeps. It would gain the day it was put to use, the method, its end worth and the tax rules, and one asset stays one record.",
    or: "In a record of its own that Finance keeps and that names the asset, so that the two are changed and approved apart.",
  },
  "card-holding": {
    question: "Where is it kept who holds a company card, and with what limits?",
    either: "On the financial instrument, one for each card. It would gain the holder, the limits with their days, and how the card ended.",
    or: "In a record of its own for each card in somebody's hands, while the financial instrument stays the one agreement with the bank that all cards draw on.",
  },
};

/** The types other drafts own, and how many contents of our documents wait for each. */
export const ELSEWHERE: Readonly<Record<string, { readonly owner: string; readonly contents: number; readonly why: string }>> = {
  "employment-contract": { owner: "human-capital", contents: 7, why: "Human Capital lists it as a choice between a record of its own and today's contract" },
  "asset-condition": { owner: "assets", contents: 2, why: "it is what one look at one asset found on one day, which is our draft asset-check under another name. It would need whether the asset was there and with whom" },
};
