import { E9_3_3, E9_3_3_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Depreciation, DepreciationComputation, FinanceAgent, FixedAssetTaxScheduleDocument } from "../../../../shared/owed.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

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
