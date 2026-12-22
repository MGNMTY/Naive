// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_1_1, E9_1_2, E9_2_3_4, E9_3_2, E9_3_2_8, E9_3_4, E9_6_1_7, E9_7, E9_7_2, E9_7_2_1 } from "./handles.ts";
import { E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CostTemplate, DecisionTemplate, FinancialPosition, ForecastTemplate, LedgerAccountTemplate, RelationshipTemplate, ReportTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const PayablesComputation = owed("payables", "computation", "a computation with no module yet");
const ReceivablesComputation = owed("receivables", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const TreasuryPolicyControl = owed("treasury-policy", "control", "a rule the function views name, with no module yet", "treasury policy");
const CashTimingDecision = owed("cash-timing", "decision", "a decision kind with no module yet", "timing of payments");
const Payables = owed("payables", "record-type", "a derived record type with no module yet");
const Receivables = owed("receivables", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BankSynced = owed("bank-synced", "trigger", "an event with no module yet", "the bank sync runs");
const CashLineCrossed = owed("cash-line-crossed", "trigger", "an event with no module yet", "a cash line crosses a threshold");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");

// APQC PCF 8.0, element 10759, name: "Manage cash"
// APQC PCF 8.0, element 10759, definition: "Taking care of all cash-related activities in the business. Manage and reconcile cash positions. Manage cash equivalents. Process and oversee electronic fund transfers. Develop cash flow forecasts. Manage cash flows. Produce cash management accounting transactions and reports. Manage and oversee banking relationships. Analyze, negotiate, resolve, and confirm bank fees."
// Ours, printed from the slots below, name: "Manage the financial position in cash"
// Ours, printed from the slots below, definition: "Manage the financial position in cash, so that the business can pay what it owes, and is not surprised by a move in cash. How much is held or owed is stated by money summary, which activity 9.7.2.1 computes. When it falls due is stated by the forecast record and the invoice record. With whom is stated by the money account record. What could change its worth is stated by the forecast record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the timing of payments decision and the payment record. It starts when the bank sync runs, the intake of a new business is finished or a cash line crosses a threshold. It reads the connection, invoice, payment, payables, receivables, budget and relationship records. It is held to the treasury policy and decision rights records. The finance agent performs it. It writes the money account, financial instrument, payment, forecast and journal entry records. It records the timing of payments decision. It computes money summary."
export const e9_7_2: Element = {
  id: "9.7.2", level: 3, parent: E9_7,
  pcf_id: 10759,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: MoneyAccount, words: "cash" }, {
    amount: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
    date: proposed([{ record: Forecast }, { record: Invoice }], TEMPLATE_DRAFT),
    with: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    moves: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed([{ decision: CashTimingDecision }, { record: Payment }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: Forecast, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: MoneySummary, type: "computed", place: "inside", by: MoneySummaryComputation },
    { record: CashTimingDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BankSynced },
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: CashLineCrossed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E9_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10893, name: "Manage and reconcile cash positions"
// APQC PCF 8.0, element 10893, definition: "Correcting cash differences in the books of accounts. Make optimum utilization of funds available in the business. Check for differences to rectify."
// Ours, printed from the slots below, name: "Reconcile the accounts for cash in the bank"
// Ours, printed from the slots below, definition: "Reconcile the accounts for cash in the bank, so that what came in and went out for cash in the bank can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the money account record and the ledger account record. What is posted to it is stated by the payment record. What it stands at is money summary, which activity 9.7.2.1 computes. It is agreed with the connection record. When it is closed is stated by nothing, because no record says when a bank account is closed for a period. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the bank sync runs, the intake of a new business is finished or a cash line crosses a threshold. It reads the connection, money account and payment records. It is held to the treasury policy and decision rights records. The finance agent performs it. It writes the money account record. It computes money summary."
export const e9_7_2_1: Element = {
  id: "9.7.2.1", level: 4, parent: E9_7_2,
  pcf_id: 10893,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.59), content: proposed("reconcile", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: MoneyAccount, words: "cash in the bank" }, {
    holds: proposed([{ record: MoneyAccount }, { record: LedgerAccount }], TEMPLATE_DRAFT),
    entries: proposed({ record: Payment }, TEMPLATE_DRAFT),
    balance: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
    proof: proposed({ record: Connection }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a bank account is closed for a period" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: MoneySummary, type: "computed", place: "inside", by: MoneySummaryComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10894, name: "Manage cash equivalents"
// APQC PCF 8.0, element 10894, definition: "Taking care of all cash-related activities in the business. Utilize short-term assets that can be easily convertible into cash, such as marketable securities, commercial paper and short-term government bonds, and treasury bills."
// Ours, printed from the slots below, name: "Manage the financial position in spare cash put into short, safe investments"
// Ours, printed from the slots below, definition: "Manage the financial position in spare cash put into short, safe investments, so that the business can pay what it owes, and is not surprised by a move in spare cash put into short, safe investments. How much is held or owed is stated by the financial instrument record. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the financial instrument record and the forecast record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the financial instrument record. It starts when the money summary record is written. It reads the money summary and forecast records. It is held to the treasury policy and decision rights records. The founder performs it. It writes the financial instrument record."
export const e9_7_2_2: Element = {
  id: "9.7.2.2", level: 4, parent: E9_7_2,
  pcf_id: 10894,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: FinancialInstrument, words: "spare cash put into short, safe investments" }, {
    amount: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed([{ record: FinancialInstrument }, { record: Forecast }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9_7_2 },
    { ref: DecisionRights, source: E9_7_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10895, name: "Process and oversee electronic fund transfers (EFTs)"
// APQC PCF 8.0, element 10895, definition: "Supervising all online transactions."
// Ours, printed from the slots below, name: "Send each transaction for a bank transfer"
// Ours, printed from the slots below, definition: "Send each transaction for a bank transfer, so that the money for a bank transfer moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record. What entitles it is stated by the payment record. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the money account record is written. It reads the payment, money account and connection records. It is held to the treasury policy and decision rights records. The founder performs it. It writes the payment record."
export const e9_7_2_3: Element = {
  id: "9.7.2.3", level: 4, parent: E9_7_2,
  pcf_id: 10895,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a bank transfer" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: Payment }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9_7_2 },
    { ref: DecisionRights, source: E9_7_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10896, name: "Develop cash flow forecasts"
// APQC PCF 8.0, element 10896, definition: "Preparing forecasts for the cash generated or used by the organization."
// Ours, printed from the slots below, name: "Make the forecast of cash coming in and going out"
// Ours, printed from the slots below, definition: "Make the forecast of cash coming in and going out, so that the business prepares for the cash coming in and going out it is likely to see, and learns how far off it was. What is expected is stated by the forecast record. The period it is for is stated by the forecast record. It is worked out from money summary, which activity 9.7.2.1 computes, payables, which activity 9.6.1.7 computes, receivables, which activity 9.2.3.4 computes and the budget record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast record holds one figure for each line and nothing on how sure it is. How far off it turned out is seen from money summary, which activity 9.7.2.1 computes. It starts when the money summary record is written. It reads the money summary, payables, receivables, invoice and budget records. It is held to the treasury policy and decision rights records. The finance agent performs it. It writes the forecast record."
export const e9_7_2_4: Element = {
  id: "9.7.2.4", level: 4, parent: E9_7_2,
  pcf_id: 10896,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Forecast, words: "cash coming in and going out" }, {
    figure: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ computed: MoneySummaryComputation, from: E9_7_2_1 }, { computed: PayablesComputation, from: E9_6_1_7 }, { computed: ReceivablesComputation, from: E9_2_3_4 }, { record: Budget }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast record holds one figure for each line and nothing on how sure it is" }, TEMPLATE_DRAFT),
    error: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Forecast, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10897, name: "Manage cash flows"
// APQC PCF 8.0, element 10897, definition: "Delaying the outflow of funds as long as possible, but encourage the inflow of as fast as possible."
// Ours, printed from the slots below, name: "Make the decision about when to pay and when to collect"
// Ours, printed from the slots below, definition: "Make the decision about when to pay and when to collect, so that the choice about when to pay and when to collect is made once, by the one who may make it, for reasons that can be read later. The question is stated by the timing of payments decision. What could be chosen is stated by the timing of payments decision. The options are judged by the policy record. What is known about each option is stated by the forecast record, money summary, which activity 9.7.2.1 computes, payables, which activity 9.6.1.7 computes and receivables, which activity 9.2.3.4 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the timing of payments decision and the payment record. It starts when the forecast record is written or the money summary record is written. It reads the forecast, money summary, payables and receivables records. It is held to the treasury policy and decision rights records. The founder performs it. It records the timing of payments decision."
export const e9_7_2_5: Element = {
  id: "9.7.2.5", level: 4, parent: E9_7_2,
  pcf_id: 10897,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Payment, words: "when to pay and when to collect" }, {
    question: proposed({ decision: CashTimingDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: CashTimingDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Forecast }, { computed: MoneySummaryComputation, from: E9_7_2_1 }, { computed: PayablesComputation, from: E9_6_1_7 }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: CashTimingDecision }, { record: Payment }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CashTimingDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Receivables, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9_7_2 },
    { ref: DecisionRights, source: E9_7_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10898, name: "Produce cash management accounting transactions and reports"
// APQC PCF 8.0, element 10898, definition: "Presenting reports on all cash-related activities. Collect and manage short-term investing activities. Prepare reports of all transactions done."
// Ours, printed from the slots below, name: "Post to the accounts for cash moved between banks and short investments"
// Ours, printed from the slots below, definition: "Post to the accounts for cash moved between banks and short investments, so that what came in and went out for cash moved between banks and short investments can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the payment record, the money account record and the financial instrument record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. Its other object is the report on cash held and moved in a period, so that its readers know how cash held and moved in a period stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the timing of payments decision. The period it covers is stated by money summary, which activity 9.7.2.1 computes. What it says is stated by money summary, which activity 9.7.2.1 computes and the journal entry record. Its figures come from the payment record, the money account record and the financial instrument record. When it is due is stated by nothing, because no record sets when the cash report is due. Who stands behind it is stated by the artifact record. It starts when the payment record is written, the money account record is written or the financial instrument record is written. It reads the payment, money account and financial instrument records. It is held to the treasury policy and decision rights records. The finance agent performs it. It writes the journal entry record."
export const e9_7_2_6: Element = {
  id: "9.7.2.6", level: 4, parent: E9_7_2,
  pcf_id: 10898,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: JournalEntry, words: "cash moved between banks and short investments" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Payment }, { record: MoneyAccount }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ReportTemplate, { of: MoneySummary, words: "cash held and moved in a period" }, {
      readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
      decides: proposed({ decision: CashTimingDecision }, TEMPLATE_DRAFT),
      period: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
      content: proposed([{ computed: MoneySummaryComputation, from: E9_7_2_1 }, { record: JournalEntry }], TEMPLATE_DRAFT),
      source: proposed([{ record: Payment }, { record: MoneyAccount }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
      due: proposed({ none: "no record sets when the cash report is due" }, TEMPLATE_DRAFT),
      signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10899, name: "Manage and oversee banking relationships"
// APQC PCF 8.0, element 10899, definition: "Maintaining and directing the course of relationships with banking partners."
// Ours, printed from the slots below, name: "Manage the relationship with each bank"
// Ours, printed from the slots below, definition: "Manage the relationship with each bank, so that each bank and the business both keep getting what they stay for. The other side is stated by the relationship record. What the business gets from it is stated by the money account record. What the business owes them is stated by the contract record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the interaction record. How it stands now is seen from the relationship record. It starts when the bank sync runs, the intake of a new business is finished or a cash line crosses a threshold. It reads the relationship and money account records. It is held to the treasury policy record. The founder performs it. It writes the money account record."
export const e9_7_2_7: Element = {
  id: "9.7.2.7", level: 4, parent: E9_7_2,
  pcf_id: 10899,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "each bank" }, {
    party: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    gives: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    owed: proposed({ record: Contract }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MoneyAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10900, name: "Analyze, negotiate, resolve, and confirm bank fees"
// APQC PCF 8.0, element 10900, definition: "Studying and finalizing bank fees for services provided by banks. Negotiate and finalize nominal fees that bank charges for various services, such as requesting a deposit slip or counter check or certifying papers."
// Ours, printed from the slots below, name: "Negotiate the cost of using a bank"
// Ours, printed from the slots below, definition: "Negotiate the cost of using a bank, so that the business knows what using a bank really takes, and whether it is worth it. The amount is stated by the payment record. What makes it go up or down is stated by the contract record. What it buys is stated by the contract record and the money account record. What it is charged to is stated by the ledger account record. What is done about it is stated by nothing, because the design names no record or decision for the fees agreed with a bank. It starts when the money account record is written or the payment record is written. It reads the relationship, money account and payment records. It is held to the decision rights record. The founder performs it."
export const e9_7_2_8: Element = {
  id: "9.7.2.8", level: 4, parent: E9_7_2,
  pcf_id: 10900,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("negotiate", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Payment, words: "using a bank" }, {
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    cause: proposed({ record: Contract }, TEMPLATE_DRAFT),
    buys: proposed([{ record: Contract }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design names no record or decision for the fees agreed with a bank" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("The design has this activity decide on bank fees, but the process lists only the decision on the timing of payments."),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
