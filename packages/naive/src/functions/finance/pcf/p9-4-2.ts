// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9_1_5, E9_3_2_8, E9_3_3, E9_3_4, E9_4, E9_4_1_4, E9_4_2, E9_4_2_3, E9_4_2_5 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { LedgerAccountTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapitalJustificationComputation = owed("capital-justification", "computation", "a computation with no module yet");
const CapitalProjectReturnComputation = owed("capital-project-return", "computation", "a computation with no module yet");
const CapitalProjectSpendComputation = owed("capital-project-spend", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const CapitalProjectReturn = owed("capital-project-return", "record-type", "a derived record type with no module yet");
const CapitalProjectSpend = owed("capital-project-spend", "record-type", "a derived record type with no module yet");
const RegisterAssetRequest = owed("register-asset", "request", "a request kind with no module yet", "register asset");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CapitalProjectApproved = owed("capital-project-approved", "trigger", "an event with no module yet", "a capital project is approved");

// APQC PCF 8.0, element 10752, name: "Perform capital project accounting"
// APQC PCF 8.0, element 10752, definition: "Accounting for large-scale and large-cost investments. Manage and account for ongoing activities related to capital projects, including setting up new projects, recording project transactions, monitoring and tracking spending, closing and capitalizing projects, and measuring the financial returns on completed projects."
// Ours, printed from the slots below, name: "Keep the accounts for each approved project from its first cost to its finished asset"
// Ours, printed from the slots below, definition: "Keep the accounts for each approved project from its first cost to its finished asset, so that what came in and went out for each approved project from its first cost to its finished asset can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is capital project spend, which activity 9.4.2.3 computes. It is agreed with the purchase order record, the invoice record and the payment record. When it is closed is stated by the project record. Who may post to it is stated by the permission record. It starts when a capital project is approved. It reads the project, purchase order, fixed asset, invoice, payment and budget records. The finance agent performs it. It writes the journal entry and ledger account records. It raises a request to register asset. It computes capital project spend and capital project return."
export const e9_4_2: Element = {
  id: "9.4.2", level: 3, parent: E9_4,
  pcf_id: 10752,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Project, words: "each approved project from its first cost to its finished asset" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: CapitalProjectSpendComputation, from: E9_4_2_3 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: PurchaseOrder }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    closed: proposed({ record: Project }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: LedgerAccount, type: "stored", place: "inside" },
    { record: CapitalProjectSpend, type: "computed", place: "inside", by: CapitalProjectSpendComputation },
    { record: CapitalProjectReturn, type: "computed", place: "inside", by: CapitalProjectReturnComputation },
    { record: RegisterAssetRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CapitalProjectApproved }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10848, name: "Create project account codes"
// APQC PCF 8.0, element 10848, definition: "Giving reference codes for every project."
// Ours, printed from the slots below, name: "Open the accounts for a newly approved project"
// Ours, printed from the slots below, definition: "Open the accounts for a newly approved project, so that what came in and went out for a newly approved project can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the project record. When it is closed is stated by the project record. Who may post to it is stated by the permission record. It starts when a capital project is approved. It reads the project record. The finance agent performs it. It writes the ledger account record."
export const e9_4_2_1: Element = {
  id: "9.4.2.1", level: 4, parent: E9_4_2,
  pcf_id: 10848,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("open", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Project, words: "a newly approved project" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed({ record: Project }, TEMPLATE_DRAFT),
    closed: proposed({ record: Project }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LedgerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Project, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10849, name: "Record project-related transactions"
// APQC PCF 8.0, element 10849, definition: "Noting every transaction during a project in a common financial database. Document all transactions associated with any project. Maintain a centralized repository of all such financial data."
// Ours, printed from the slots below, name: "Post to the accounts for each project's costs"
// Ours, printed from the slots below, definition: "Post to the accounts for each project's costs, so that what came in and went out for each project's costs can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is capital project spend, which activity 9.4.2.3 computes. It is agreed with the purchase order record, the invoice record and the payment record. When it is closed is stated by the project record. Who may post to it is stated by the permission record. It starts when the ledger account record is written. It reads the project, purchase order, invoice, payment and ledger account records. The finance agent performs it. It writes the journal entry record."
export const e9_4_2_2: Element = {
  id: "9.4.2.2", level: 4, parent: E9_4_2,
  pcf_id: 10849,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.52), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Project, words: "each project's costs" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: CapitalProjectSpendComputation, from: E9_4_2_3 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: PurchaseOrder }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    closed: proposed({ record: Project }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10850, name: "Monitor and track capital projects and budget spending"
// APQC PCF 8.0, element 10850, definition: "Evaluating project progress and funds invested. Observe and track significant funds invested on any long-term project. Compare to budget."
// Ours, printed from the slots below, name: "Track the performance of each project's spending against its budget"
// Ours, printed from the slots below, definition: "Track the performance of each project's spending against its budget, so that where each project's spending against its budget falls short is seen while there is still time to act. What was expected is stated by the project record and the budget record. What happened is stated by the journal entry record and the purchase order record. How far apart the two are is capital project spend, which activity 9.4.2.3 computes. Why they differ is stated by nothing, because no record says why a project spends more or less than planned. What is done about it is stated by nothing, because the design names no step for a project that goes over its budget. It starts when the journal entry record is written. It reads the project, journal entry, purchase order and budget records. The finance agent performs it. It computes capital project spend."
export const e9_4_2_3: Element = {
  id: "9.4.2.3", level: 4, parent: E9_4_2,
  pcf_id: 10850,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Project, words: "each project's spending against its budget" }, {
    expected: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    happened: proposed([{ record: JournalEntry }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    gap: proposed({ computed: CapitalProjectSpendComputation, from: E9_4_2_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a project spends more or less than planned" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design names no step for a project that goes over its budget" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CapitalProjectSpend, type: "computed", place: "inside", by: CapitalProjectSpendComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10851, name: "Close/capitalize projects"
// APQC PCF 8.0, element 10851, definition: "Checking for returns generated from projects for decision making. Evaluate capital projects that require heavy investments. Decide whether to proceed based on the revenues generated."
// Ours, printed from the slots below, name: "Close the accounts for a finished project that becomes an asset"
// Ours, printed from the slots below, definition: "Close the accounts for a finished project that becomes an asset, so that what came in and went out for a finished project that becomes an asset can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is capital project spend, which activity 9.4.2.3 computes. It is agreed with the fixed asset record and capital project spend, which activity 9.4.2.3 computes. When it is closed is stated by the project record. Who may post to it is stated by the permission record. It starts when the capital project spend record is written or the ledger account record is written. It reads the project, capital project spend, journal entry and ledger account records. The finance agent performs it. It writes the journal entry record. It raises a request to register asset."
export const e9_4_2_4: Element = {
  id: "9.4.2.4", level: 4, parent: E9_4_2,
  pcf_id: 10851,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("close", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Project, words: "a finished project that becomes an asset" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: CapitalProjectSpendComputation, from: E9_4_2_3 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: FixedAsset }, { computed: CapitalProjectSpendComputation, from: E9_4_2_3 }], TEMPLATE_DRAFT),
    closed: proposed({ record: Project }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: RegisterAssetRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: CapitalProjectSpend, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("projects for decision making", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10852, name: "Measure financial returns on completed capital projects"
// APQC PCF 8.0, element 10852, definition: "Comparing a finished project's profitability with forecasted returns. Scrutinize revenues generated by completed projects that required heavy investments. Determine profitability."
// Ours, printed from the slots below, name: "Measure the performance of each finished project in money earned back"
// Ours, printed from the slots below, definition: "Measure the performance of each finished project in money earned back, so that where each finished project in money earned back falls short is seen while there is still time to act. What was expected is stated by capital justification, which activity 9.4.1.4 computes. What happened is stated by the journal entry record and capital project spend, which activity 9.4.2.3 computes. How far apart the two are is capital project return, which activity 9.4.2.5 computes. Why they differ is stated by nothing, because no record says why a project earned back more or less than hoped. What is done about it is stated by nothing, because the design names no step that follows from the figure. It starts when the capital project spend record is written or the journal entry record is written. It reads the project, fixed asset, capital project spend, journal entry and budget records. The finance agent performs it. It computes capital project return."
export const e9_4_2_5: Element = {
  id: "9.4.2.5", level: 4, parent: E9_4_2,
  pcf_id: 10852,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Project, words: "each finished project in money earned back" }, {
    expected: proposed({ computed: CapitalJustificationComputation, from: E9_4_1_4 }, TEMPLATE_DRAFT),
    happened: proposed([{ record: JournalEntry }, { computed: CapitalProjectSpendComputation, from: E9_4_2_3 }], TEMPLATE_DRAFT),
    gap: proposed({ computed: CapitalProjectReturnComputation, from: E9_4_2_5 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a project earned back more or less than hoped" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design names no step that follows from the figure" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CapitalProjectReturn, type: "computed", place: "inside", by: CapitalProjectReturnComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: CapitalProjectSpend, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
