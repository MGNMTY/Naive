import { E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_3_1 } from "../../../external-relationships/handles.ts";
import { E9, E9_1_5, E9_3, E9_3_2, E9_3_2_8, E9_3_3_6, E9_3_4, E9_9_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { Depreciation, DepreciationComputation, FinanceAgent, FixedAssetPolicyControl, FixedAssetTaxScheduleDocument, PeriodEnded, TrialBalanceComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const FixedAssetAdded = owed("fixed-asset-added", "trigger", "an event with no module yet", "an asset is added to Assets' register");
const FixedAssetChanged = owed("fixed-asset-changed", "trigger", "an event with no module yet", "an asset is changed in Assets' register");
const FixedAssetDisposed = owed("fixed-asset-disposed", "trigger", "an event with no module yet", "an asset is disposed of in Assets' register");

// APQC PCF 8.0, element 10749, name: "Perform fixed-asset accounting"
// APQC PCF 8.0, element 10749, definition: "Accounting for long-term and fixed assets. Record purchased, fixed assets that are not easily convertible into cash. Account for costs, useful life, resale value, depreciation, and amortization."
// Ours, printed from the slots below, name: "Keep the accounts for assets the business uses for years"
// Ours, printed from the slots below, definition: "Keep the accounts for assets the business uses for years, so that what came in and went out for assets the business uses for years can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes and depreciation, which activity 9.3.3.6 computes. It is agreed with the fixed asset record and the lease record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset, lease, purchase order, invoice and ledger account records. It is held to the fixed-asset policy record. The finance agent performs it. It writes the journal entry, policy and request records. It computes depreciation. It compiles fixed-asset tax schedule."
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
    { record: Request, type: "stored", place: "inside" },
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
