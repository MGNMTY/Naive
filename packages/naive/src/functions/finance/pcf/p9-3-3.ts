// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_5, E9_3, E9_3_2, E9_3_3, E9_3_4, E9_9_2 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { DepreciationComputation } from "../../metamodel/owed-computations.ts";
import { FixedAssetPolicyControl } from "../../metamodel/owed-controls.ts";
import { FixedAssetTaxScheduleDocument } from "../../metamodel/owed-documents.ts";
import { Depreciation } from "../../metamodel/owed-records.ts";
import { AssetRegisterRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { FixedAssetAdded, FixedAssetChanged, FixedAssetDisposed, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";

// APQC PCF 8.0, element 10749, name: "Perform fixed-asset accounting"
// APQC PCF 8.0, element 10749, definition: "Accounting for long-term and fixed assets. Record purchased, fixed assets that are not easily convertible into cash. Account for costs, useful life, resale value, depreciation, and amortization."
export const e9_3_3: Element = {
  id: "9.3.3", level: 3, parent: E9_3,
  pcf_id: 10749,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.5), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_9_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10828, name: "Establish fixed-asset policies and procedures"
// APQC PCF 8.0, element 10828, definition: "Creating rules for fixed assets market valuation. Make rules and regulations for fixed assets regarding depreciation, provisions, resale, usage, etc."
export const e9_3_3_1: Element = {
  id: "9.3.3.1", level: 4, parent: E9_3_3,
  pcf_id: 10828,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10829, name: "Maintain fixed-asset master data files"
// APQC PCF 8.0, element 10829, definition: "Keeping reports up-to-date regarding fixed assets. Create a fixed assets database detailing price, life cycle, depreciation rate, resale value, installation information, usage information, etc."
export const e9_3_3_2: Element = {
  id: "9.3.3.2", level: 4, parent: E9_3_3,
  pcf_id: 10829,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.67), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AssetRegisterRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10830, name: "Process and record fixed-asset additions and retires"
// APQC PCF 8.0, element 10830, definition: "Keeping a summary of sales and purchases of assets. Record any expenses made for new assets purchased and sales of any old assets during the fiscal year."
export const e9_3_3_3: Element = {
  id: "9.3.3.3", level: 4, parent: E9_3_3,
  pcf_id: 10830,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.59), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10831, name: "Process and record fixed-asset adjustments, enhancements, revaluations, and transfers"
// APQC PCF 8.0, element 10831, definition: "Keeping a summary of expenses for installing and modifying assets. Record any expenses made for new assets purchased, any expenses incurred on improvements, the valuation of assets to reach current market price, and any transfer assets from one location to another during the fiscal year."
export const e9_3_3_4: Element = {
  id: "9.3.3.4", level: 4, parent: E9_3_3,
  pcf_id: 10831,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.65), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10832, name: "Process and record fixed-asset maintenance and repair expenses"
// APQC PCF 8.0, element 10832, definition: "Maintaining a record of expenses necessitated for repairs and the preservation of assets. Administer and oversee the maintenance and repair of any fixed assets. Record all related transactions."
export const e9_3_3_5: Element = {
  id: "9.3.3.5", level: 4, parent: E9_3_3,
  pcf_id: 10832,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10833, name: "Calculate and record depreciation expense"
// APQC PCF 8.0, element 10833, definition: "Carrying out accounting for depreciation over fixed assets. Compute the sums necessitated. Maintain a record of the cost value of fixed assets over their useful life in the book of accounts."
export const e9_3_3_6: Element = {
  id: "9.3.3.6", level: 4, parent: E9_3_3,
  pcf_id: 10833,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.34), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10834, name: "Reconcile fixed-asset ledger"
// APQC PCF 8.0, element 10834, definition: "Balancing the ledger account balance for fixed assets. Correct errors in the books of fixed assets. Provide correct information in relevant accounts."
export const e9_3_3_7: Element = {
  id: "9.3.3.7", level: 4, parent: E9_3_3,
  pcf_id: 10834,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Depreciation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10835, name: "Track fixed-assets including physical inventory"
// APQC PCF 8.0, element 10835, definition: "Checking and updating the record of all raw materials and fixed assets. Track all fixes asset. Maintain a record of all inventory items."
export const e9_3_3_8: Element = {
  id: "9.3.3.8", level: 4, parent: E9_3_3,
  pcf_id: 10835,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AssetRegisterRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FixedAsset, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10836, name: "Provide fixed-asset data to support tax, statutory, and regulatory reporting"
// APQC PCF 8.0, element 10836, definition: "Showing market value and related expenses on fixed assets data for taxation. Provide complete information recorded in the books of fixed assets about purchase price, depreciation, installation charges, resale market value etc. for tax and regulatory purposes."
export const e9_3_3_9: Element = {
  id: "9.3.3.9", level: 4, parent: E9_3_3,
  pcf_id: 10836,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.37), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FixedAssetTaxScheduleDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Depreciation, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support tax", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};
