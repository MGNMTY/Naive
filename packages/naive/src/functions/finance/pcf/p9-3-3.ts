// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_5, E9_3, E9_3_2, E9_3_2_8, E9_3_3, E9_3_3_2, E9_3_3_6, E9_3_3_8, E9_3_4, E9_9_2 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CostTemplate, LedgerAccountTemplate, PolicyTemplate, ProcessTemplate, ReportTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DepreciationComputation = owed("depreciation", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const FixedAssetPolicyControl = owed("fixed-asset-policy", "control", "a rule the function views name, with no module yet", "fixed-asset policy");
const FixedAssetTaxScheduleDocument = owed("fixed-asset-tax-schedule", "document-kind", "a document kind with no module yet", "fixed-asset tax schedule");
const Depreciation = owed("depreciation", "record-type", "a derived record type with no module yet");
const AssetRegisterRequest = owed("asset-register", "request", "a request kind with no module yet", "asset register");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FixedAssetAdded = owed("fixed-asset-added", "trigger", "an event with no module yet", "an asset is added to Assets' register");
const FixedAssetChanged = owed("fixed-asset-changed", "trigger", "an event with no module yet", "an asset is changed in Assets' register");
const FixedAssetDisposed = owed("fixed-asset-disposed", "trigger", "an event with no module yet", "an asset is disposed of in Assets' register");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10749, name: "Perform fixed-asset accounting"
// APQC PCF 8.0, element 10749, definition: "Accounting for long-term and fixed assets. Record purchased, fixed assets that are not easily convertible into cash. Account for costs, useful life, resale value, depreciation, and amortization."
// Ours, printed from the slots below, name: "Keep the accounts for assets the business uses for years"
// Ours, printed from the slots below, definition: "Keep the accounts for assets the business uses for years, so that what came in and went out for assets the business uses for years can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes and depreciation, which activity 9.3.3.6 computes. It is agreed with the fixed asset record and the lease record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset, lease, purchase order, invoice and ledger account records. It is held to the fixed-asset policy record. The finance agent performs it. It writes the journal entry and policy records. It raises an asset register request. It computes depreciation. It compiles fixed-asset tax schedule."
export const e9_3_3: Element = {
  id: "9.3.3", level: 3, parent: E9_3,
  pcf_id: 10749,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.5), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FixedAsset, words: "assets the business uses for years" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed([{ computed: TrialBalanceComputation, from: E9_3_2_8 }, { computed: DepreciationComputation, from: E9_3_3_6 }], TEMPLATE_DRAFT),
    proof: proposed([{ record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: Depreciation, type: "computed", place: "inside", by: DepreciationComputation },
    { record: FixedAssetTaxScheduleDocument, type: "compiled", place: "inside" },
    { record: AssetRegisterRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FixedAssetPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FixedAssetAdded },
    { kind: "event", ref: FixedAssetChanged },
    { kind: "event", ref: FixedAssetDisposed },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_9_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10828, name: "Establish fixed-asset policies and procedures"
// APQC PCF 8.0, element 10828, definition: "Creating rules for fixed assets market valuation. Make rules and regulations for fixed assets regarding depreciation, provisions, resale, usage, etc."
// Ours, printed from the slots below, name: "Write the policy on recording and valuing assets used for years"
// Ours, printed from the slots below, definition: "Write the policy on recording and valuing assets used for years, so that every case of recording and valuing assets used for years is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the control test record and the audit finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for recording and valuing assets used for years, so that recording and valuing assets used for years comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the fixed asset record and the lease record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the journal entry record and depreciation, which activity 9.3.3.6 computes. Whether it goes right is seen from the control test record. Who answers for it is stated by the process record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset and lease records. It is held to the fixed-asset policy record. The finance agent performs it. It writes the policy record."
export const e9_3_3_1: Element = {
  id: "9.3.3.1", level: 4, parent: E9_3_3,
  pcf_id: 10828,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: FixedAsset, words: "recording and valuing assets used for years" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: ControlTest }, { record: AuditFinding }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: FixedAsset, words: "recording and valuing assets used for years" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed([{ record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed([{ record: JournalEntry }, { computed: DepreciationComputation, from: E9_3_3_6 }], TEMPLATE_DRAFT),
      watched: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10829, name: "Maintain fixed-asset master data files"
// APQC PCF 8.0, element 10829, definition: "Keeping reports up-to-date regarding fixed assets. Create a fixed assets database detailing price, life cycle, depreciation rate, resale value, installation information, usage information, etc."
// Ours, printed from the slots below, name: "Raise each request for a correction to the asset register"
// Ours, printed from the slots below, definition: "Raise each request for a correction to the asset register, so that whoever asks for a correction to the asset register gets a fair answer in time. Who asks is stated by an asset register request that activity 9.3.3.2 raises. What is asked is stated by an asset register request that activity 9.3.3.2 raises. What entitles them to it is stated by the purchase order record, the invoice record and the lease record. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the fixed asset record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset, lease, purchase order and invoice records. It is held to the fixed-asset policy record. The finance agent performs it. It raises an asset register request."
export const e9_3_3_2: Element = {
  id: "9.3.3.2", level: 4, parent: E9_3_3,
  pcf_id: 10829,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.67), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "a correction to the asset register" }, {
    asker: proposed({ request: AssetRegisterRequest, raised_by: E9_3_3_2 }, TEMPLATE_DRAFT),
    asked: proposed({ request: AssetRegisterRequest, raised_by: E9_3_3_2 }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: PurchaseOrder }, { record: Invoice }, { record: Lease }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AssetRegisterRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10830, name: "Process and record fixed-asset additions and retires"
// APQC PCF 8.0, element 10830, definition: "Keeping a summary of sales and purchases of assets. Record any expenses made for new assets purchased and sales of any old assets during the fiscal year."
// Ours, printed from the slots below, name: "Post to the accounts for assets bought and assets let go"
// Ours, printed from the slots below, definition: "Post to the accounts for assets bought and assets let go, so that what came in and went out for assets bought and assets let go can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the purchase order record, the invoice record and the fixed asset record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset, lease, purchase order, invoice and ledger account records. It is held to the fixed-asset policy record. The finance agent performs it. It writes the journal entry record."
export const e9_3_3_3: Element = {
  id: "9.3.3.3", level: 4, parent: E9_3_3,
  pcf_id: 10830,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.59), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FixedAsset, words: "assets bought and assets let go" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: PurchaseOrder }, { record: Invoice }, { record: FixedAsset }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: FixedAssetPolicyControl, source: E9_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10831, name: "Process and record fixed-asset adjustments, enhancements, revaluations, and transfers"
// APQC PCF 8.0, element 10831, definition: "Keeping a summary of expenses for installing and modifying assets. Record any expenses made for new assets purchased, any expenses incurred on improvements, the valuation of assets to reach current market price, and any transfer assets from one location to another during the fiscal year."
// Ours, printed from the slots below, name: "Adjust the accounts for assets improved, revalued or moved"
// Ours, printed from the slots below, definition: "Adjust the accounts for assets improved, revalued or moved, so that what came in and went out for assets improved, revalued or moved can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the fixed asset record and the invoice record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset, lease, invoice and ledger account records. It is held to the fixed-asset policy record. The finance agent performs it. It writes the journal entry record."
export const e9_3_3_4: Element = {
  id: "9.3.3.4", level: 4, parent: E9_3_3,
  pcf_id: 10831,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.65), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FixedAsset, words: "assets improved, revalued or moved" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: FixedAsset }, { record: Invoice }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: FixedAssetPolicyControl, source: E9_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10832, name: "Process and record fixed-asset maintenance and repair expenses"
// APQC PCF 8.0, element 10832, definition: "Maintaining a record of expenses necessitated for repairs and the preservation of assets. Administer and oversee the maintenance and repair of any fixed assets. Record all related transactions."
// Ours, printed from the slots below, name: "Post to the accounts for upkeep and repair of assets"
// Ours, printed from the slots below, definition: "Post to the accounts for upkeep and repair of assets, so that what came in and went out for upkeep and repair of assets can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the purchase order record and the invoice record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset, purchase order, invoice and ledger account records. It is held to the fixed-asset policy record. The finance agent performs it. It writes the journal entry record."
export const e9_3_3_5: Element = {
  id: "9.3.3.5", level: 4, parent: E9_3_3,
  pcf_id: 10832,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FixedAsset, words: "upkeep and repair of assets" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: PurchaseOrder }, { record: Invoice }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: FixedAssetPolicyControl, source: E9_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10833, name: "Calculate and record depreciation expense"
// APQC PCF 8.0, element 10833, definition: "Carrying out accounting for depreciation over fixed assets. Compute the sums necessitated. Maintain a record of the cost value of fixed assets over their useful life in the book of accounts."
// Ours, printed from the slots below, name: "Work out the cost of each asset wearing out over its life"
// Ours, printed from the slots below, definition: "Work out the cost of each asset wearing out over its life, so that the business knows what each asset wearing out over its life really takes, and whether it is worth it. The amount is stated by depreciation, which activity 9.3.3.6 computes. What makes it go up or down is stated by the fixed asset record and the policy record. What it buys is stated by the fixed asset record. What it is charged to is stated by the ledger account record and the journal entry record. What is done about it is stated by nothing, because the figure is posted to the books and nothing more is done about it. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset, lease and ledger account records. It is held to the fixed-asset policy record. The finance agent performs it. It writes the journal entry record. It computes depreciation."
export const e9_3_3_6: Element = {
  id: "9.3.3.6", level: 4, parent: E9_3_3,
  pcf_id: 10833,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.34), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: FixedAsset, words: "each asset wearing out over its life" }, {
    amount: proposed({ computed: DepreciationComputation, from: E9_3_3_6 }, TEMPLATE_DRAFT),
    cause: proposed([{ record: FixedAsset }, { record: Policy }], TEMPLATE_DRAFT),
    buys: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    charged_to: proposed([{ record: LedgerAccount }, { record: JournalEntry }], TEMPLATE_DRAFT),
    answer: proposed({ none: "the figure is posted to the books and nothing more is done about it" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Depreciation, type: "computed", place: "inside", by: DepreciationComputation },
    { record: JournalEntry, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: FixedAssetPolicyControl, source: E9_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10834, name: "Reconcile fixed-asset ledger"
// APQC PCF 8.0, element 10834, definition: "Balancing the ledger account balance for fixed assets. Correct errors in the books of fixed assets. Provide correct information in relevant accounts."
// Ours, printed from the slots below, name: "Reconcile the accounts for assets on the asset register"
// Ours, printed from the slots below, definition: "Reconcile the accounts for assets on the asset register, so that what came in and went out for assets on the asset register can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes and depreciation, which activity 9.3.3.6 computes. It is agreed with the fixed asset record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the depreciation record is written. It reads the fixed asset, ledger account, journal entry and depreciation records. It is held to the fixed-asset policy record. The finance agent performs it. It writes the journal entry record."
export const e9_3_3_7: Element = {
  id: "9.3.3.7", level: 4, parent: E9_3_3,
  pcf_id: 10834,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FixedAsset, words: "assets on the asset register" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed([{ computed: TrialBalanceComputation, from: E9_3_2_8 }, { computed: DepreciationComputation, from: E9_3_3_6 }], TEMPLATE_DRAFT),
    proof: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Depreciation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10835, name: "Track fixed-assets including physical inventory"
// APQC PCF 8.0, element 10835, definition: "Checking and updating the record of all raw materials and fixed assets. Track all fixes asset. Maintain a record of all inventory items."
// Ours, printed from the slots below, name: "Raise each request for a physical count of assets"
// Ours, printed from the slots below, definition: "Raise each request for a physical count of assets, so that whoever asks for a physical count of assets gets a fair answer in time. Who asks is stated by an asset register request that activity 9.3.3.8 raises. What is asked is stated by an asset register request that activity 9.3.3.8 raises. What entitles them to it is stated by nothing, because no record says how often assets must be counted. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the fixed asset record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset record. It is held to the fixed-asset policy record. The finance agent performs it. It raises an asset register request."
export const e9_3_3_8: Element = {
  id: "9.3.3.8", level: 4, parent: E9_3_3,
  pcf_id: 10835,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "a physical count of assets" }, {
    asker: proposed({ request: AssetRegisterRequest, raised_by: E9_3_3_8 }, TEMPLATE_DRAFT),
    asked: proposed({ request: AssetRegisterRequest, raised_by: E9_3_3_8 }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "no record says how often assets must be counted" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AssetRegisterRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FixedAsset, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10836, name: "Provide fixed-asset data to support tax, statutory, and regulatory reporting"
// APQC PCF 8.0, element 10836, definition: "Showing market value and related expenses on fixed assets data for taxation. Provide complete information recorded in the books of fixed assets about purchase price, depreciation, installation charges, resale market value etc. for tax and regulatory purposes."
// Ours, printed from the slots below, name: "Prepare the report on each asset for tax and legal filings"
// Ours, printed from the slots below, definition: "Prepare the report on each asset for tax and legal filings, so that its readers know how each asset for tax and legal filings stands, and can trust the figures without asking again. Who reads it is stated by the obligation record and the tax registration record. What they decide with it is stated by nothing, because it feeds the tax return and legal reports, and no choice is made with it. The period it covers is stated by the fixed-asset tax schedule record. What it says is stated by the fixed-asset tax schedule record. Its figures come from the fixed asset record, the lease record, depreciation, which activity 9.3.3.6 computes and the journal entry record. When it is due is stated by the obligation record and the tax registration record. Who stands behind it is stated by the element owners record. It starts when the depreciation record is written or the journal entry record is written. It reads the fixed asset, lease, depreciation and journal entry records. It is held to the fixed-asset policy record. The finance agent performs it. It compiles fixed-asset tax schedule."
export const e9_3_3_9: Element = {
  id: "9.3.3.9", level: 4, parent: E9_3_3,
  pcf_id: 10836,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.37), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: FixedAsset, words: "each asset for tax and legal filings" }, {
    readers: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    decides: proposed({ none: "it feeds the tax return and legal reports, and no choice is made with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: FixedAssetTaxScheduleDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: FixedAssetTaxScheduleDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: FixedAsset }, { record: Lease }, { computed: DepreciationComputation, from: E9_3_3_6 }, { record: JournalEntry }], TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FixedAssetTaxScheduleDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Depreciation, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support tax", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
