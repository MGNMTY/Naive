// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_3_2, E9_3_2_8, E9_3_4, E9_9, E9_9_2, E9_9_2_6 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, LedgerAccountTemplate, ObligationTemplate, ReportTemplate, RequestTemplate, TaxTemplate } from "../../metamodel/head-nouns.ts";
import { AuthorityNotice } from "../../../records/types/authority-notice.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TaxComplianceComputation = owed("tax-compliance", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const TaxPlanningDecision = owed("tax-planning", "decision", "a decision kind with no module yet", "tax planning");
const TaxStrategyDecision = owed("tax-strategy", "decision", "a decision kind with no module yet", "tax strategy");
const FixedAssetTaxScheduleDocument = owed("fixed-asset-tax-schedule", "document-kind", "a document kind with no module yet", "fixed-asset tax schedule");
const TaxReturnDocument = owed("tax-return", "document-kind", "a document kind with no module yet", "tax return");
const TaxCompliance = owed("tax-compliance", "record-type", "a derived record type with no module yet");
const FileRequest = owed("file", "request", "a request kind with no module yet", "file a return or report");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const TaxFilingDateNear = owed("tax-filing-date-near", "trigger", "a schedule with no module yet", "the filing date on a tax obligation nears");

// APQC PCF 8.0, element 10766, name: "Process taxes"
// APQC PCF 8.0, element 10766, definition: "Processing the taxes of the organization in line with the regional taxation structure, including corporate, property, excise, and service taxes."
// Ours, printed from the slots below, name: "Work out and file the taxes on each period's sales, profit, pay and property"
// Ours, printed from the slots below, definition: "Work out and file the taxes on each period's sales, profit, pay and property, so that the right tax on each period's sales, profit, pay and property is paid on time, and no more than is owed. Which authority it is owed to is stated by the tax registration record. What it is worked out on is stated by the journal entry record, the invoice record, the pay run record and the fixed-asset tax schedule record. How much is owed is stated by the tax return record. When it is filed and paid is stated by the obligation record and the tax registration record. The figure is proved by the journal entry record, the invoice record and the pay run record. The return is signed only by the decision rights record. It starts when the filing date on a tax obligation nears or a period ends. It reads the tax registration, journal entry, invoice, pay run, fixed-asset tax schedule and obligation records. It is held to the obligation record. The finance agent performs it. It writes the journal entry record. It records the tax planning decision. It raises a request to file a return or report. It computes tax compliance. It compiles tax return."
export const e9_9_2: Element = {
  id: "9.9.2", level: 3, parent: E9_9,
  pcf_id: 10766,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out and file", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TaxTemplate, { of: JournalEntry, words: "each period's sales, profit, pay and property" }, {
    owed_to: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    base: proposed([{ record: JournalEntry }, { record: Invoice }, { record: PayRun }, { record: FixedAssetTaxScheduleDocument }], TEMPLATE_DRAFT),
    amount: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    proof: proposed([{ record: JournalEntry }, { record: Invoice }, { record: PayRun }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TaxReturnDocument, type: "compiled", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: TaxCompliance, type: "computed", place: "inside", by: TaxComplianceComputation },
    { record: TaxPlanningDecision, type: "stored", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: FixedAssetTaxScheduleDocument, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Obligation, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: TaxFilingDateNear },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10930, name: "Perform tax planning/strategy"
// APQC PCF 8.0, element 10930, definition: "Creating and implementing strategies for taxes to be paid or collected by the business."
// Ours, printed from the slots below, name: "Make the decision about lowering this year's tax within the law"
// Ours, printed from the slots below, definition: "Make the decision about lowering this year's tax within the law, so that the choice about lowering this year's tax within the law is made once, by the one who may make it, for reasons that can be read later. The question is stated by the tax planning decision. What could be chosen is stated by the tax planning decision. The options are judged by the tax strategy decision and the obligation record. What is known about each option is stated by the journal entry record and the tax registration record. Who may decide is stated by the decision rights record. What follows from it is stated by the tax planning decision. It starts when the filing date on a tax obligation nears or a period ends. It reads the tax registration, journal entry and obligation records. It is held to the obligation record. The founder performs it. It records the tax planning decision."
export const e9_9_2_1: Element = {
  id: "9.9.2.1", level: 4, parent: E9_9_2,
  pcf_id: 10930,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: TaxRegistration, words: "lowering this year's tax within the law" }, {
    question: proposed({ decision: TaxPlanningDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: TaxPlanningDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ decision: TaxStrategyDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: JournalEntry }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: TaxPlanningDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TaxPlanningDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10931, name: "Prepare tax returns"
// APQC PCF 8.0, element 10931, definition: "Preparing and submitting tax reports for every employee to the tax department in order to show the tax paid and deducted from their salaries in the year."
// Ours, printed from the slots below, name: "Prepare the report on tax owed at home for a period"
// Ours, printed from the slots below, definition: "Prepare the report on tax owed at home for a period, so that its readers know how tax owed at home for a period stands, and can trust the figures without asking again. Who reads it is stated by the tax registration record. What they decide with it is stated by the authority notice record. The period it covers is stated by the tax return record. What it says is stated by the tax return record. Its figures come from the journal entry record, the invoice record, the pay run record and the fixed-asset tax schedule record. When it is due is stated by the obligation record and the tax registration record. Who stands behind it is stated by the decision rights record. It starts when the filing date on a tax obligation nears or a period ends. It reads the tax registration, journal entry, invoice, pay run, fixed-asset tax schedule and obligation records. It is held to the obligation record. The finance agent performs it. It raises a request to file a return or report. It compiles tax return."
export const e9_9_2_2: Element = {
  id: "9.9.2.2", level: 4, parent: E9_9_2,
  pcf_id: 10931,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: TaxRegistration, words: "tax owed at home for a period" }, {
    readers: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    decides: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    period: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { record: Invoice }, { record: PayRun }, { record: FixedAssetTaxScheduleDocument }], TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TaxReturnDocument, type: "compiled", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: FixedAssetTaxScheduleDocument, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("show the tax paid", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10932, name: "Prepare foreign taxes"
// APQC PCF 8.0, element 10932, definition: "Preparing reports about paid or accrued foreign taxes to an overseas country."
// Ours, printed from the slots below, name: "Prepare the report on tax owed abroad for a period"
// Ours, printed from the slots below, definition: "Prepare the report on tax owed abroad for a period, so that its readers know how tax owed abroad for a period stands, and can trust the figures without asking again. Who reads it is stated by the tax registration record. What they decide with it is stated by the authority notice record. The period it covers is stated by the tax return record. What it says is stated by the tax return record. Its figures come from the journal entry record and the invoice record. When it is due is stated by the obligation record and the tax registration record. Who stands behind it is stated by the decision rights record. It starts when the filing date on a tax obligation nears or a period ends. It reads the tax registration, journal entry, invoice and obligation records. It is held to the obligation record. The finance agent performs it. It compiles tax return."
export const e9_9_2_3: Element = {
  id: "9.9.2.3", level: 4, parent: E9_9_2,
  pcf_id: 10932,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: TaxRegistration, words: "tax owed abroad for a period" }, {
    readers: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    decides: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    period: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { record: Invoice }], TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TaxReturnDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10933, name: "Calculate deferred taxes"
// APQC PCF 8.0, element 10933, definition: "Calculating the income that has been realized when the tax on that income has not."
// Ours, printed from the slots below, name: "Work out the taxes on income that is taxed in a later year than it is booked"
// Ours, printed from the slots below, definition: "Work out the taxes on income that is taxed in a later year than it is booked, so that the right tax on income that is taxed in a later year than it is booked is paid on time, and no more than is owed. Which authority it is owed to is stated by the tax registration record. What it is worked out on is stated by the journal entry record and the fixed-asset tax schedule record. How much is owed is stated by the journal entry record. When it is filed and paid is stated by nothing, because no record says when tax put off to a later year falls due. The figure is proved by the fixed-asset tax schedule record. The return is signed by nothing, because tax put off to a later year is on no return yet. It starts when the filing date on a tax obligation nears or a period ends. It reads the journal entry and fixed-asset tax schedule records. It is held to the obligation record. The finance agent performs it. It writes the journal entry record."
export const e9_9_2_4: Element = {
  id: "9.9.2.4", level: 4, parent: E9_9_2,
  pcf_id: 10933,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.46), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TaxTemplate, { of: JournalEntry, words: "income that is taxed in a later year than it is booked" }, {
    owed_to: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    base: proposed([{ record: JournalEntry }, { record: FixedAssetTaxScheduleDocument }], TEMPLATE_DRAFT),
    amount: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when tax put off to a later year falls due" }, TEMPLATE_DRAFT),
    proof: proposed({ record: FixedAssetTaxScheduleDocument }, TEMPLATE_DRAFT),
    signed_by: proposed({ none: "tax put off to a later year is on no return yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: FixedAssetTaxScheduleDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10934, name: "Account for taxes"
// APQC PCF 8.0, element 10934, definition: "Managing the organization's financial accounts for the purpose of taxation. Prepare and maintain the tax paid by the organization to the country they have business in."
// Ours, printed from the slots below, name: "Post to the accounts for tax owed and tax paid"
// Ours, printed from the slots below, definition: "Post to the accounts for tax owed and tax paid, so that what came in and went out for tax owed and tax paid can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the invoice record, the pay run record and the tax registration record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the filing date on a tax obligation nears or a period ends. It reads the journal entry, invoice, pay run and tax registration records. It is held to the obligation record. The finance agent performs it. It writes the journal entry record."
export const e9_9_2_5: Element = {
  id: "9.9.2.5", level: 4, parent: E9_9_2,
  pcf_id: 10934,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: TaxRegistration, words: "tax owed and tax paid" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Invoice }, { record: PayRun }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("taxation", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10935, name: "Monitor tax compliance"
// APQC PCF 8.0, element 10935, definition: "Checking and correcting the tax policies according to the rules and regulations set by the organization."
// Ours, printed from the slots below, name: "Check the obligations on filing and paying tax on time"
// Ours, printed from the slots below, definition: "Check the obligations on filing and paying tax on time, so that the business does what it must about filing and paying tax on time, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record and the tax registration record. That it was kept is shown by tax compliance, which activity 9.9.2.6 computes. What follows when it is not kept is stated by the obligation record. It starts when the tax return record is written. It reads the tax registration, obligation and tax return records. It is held to the obligation record. The finance agent performs it. It computes tax compliance."
export const e9_9_2_6: Element = {
  id: "9.9.2.6", level: 4, parent: E9_9_2,
  pcf_id: 10935,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("check", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "filing and paying tax on time" }, {
    says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    shown: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TaxCompliance, type: "computed", place: "inside", by: TaxComplianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: TaxReturnDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10936, name: "Address tax inquiries"
// APQC PCF 8.0, element 10936, definition: "Addressing any tax queries by any regulatory or government authorities. Review historical records related to taxation within the organization in order to respond to queries."
// Ours, printed from the slots below, name: "Answer each request for the facts behind a tax return"
// Ours, printed from the slots below, definition: "Answer each request for the facts behind a tax return, so that whoever asks for the facts behind a tax return gets a fair answer in time. Who asks is stated by the authority notice record. What is asked is stated by the authority notice record. What entitles them to it is stated by the obligation record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the authority notice record. The answer, and why, is stated by the authority notice record. It starts when the tax return record is written or the journal entry record is written. It reads the tax return, journal entry, tax registration and obligation records. It is held to the obligation record. The founder performs it. It computes tax compliance."
export const e9_9_2_7: Element = {
  id: "9.9.2.7", level: 4, parent: E9_9_2,
  pcf_id: 10936,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: AuthorityNotice, words: "the facts behind a tax return" }, {
    asker: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    asked: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    answer: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TaxCompliance, type: "computed", place: "inside", by: TaxComplianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxReturnDocument, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
