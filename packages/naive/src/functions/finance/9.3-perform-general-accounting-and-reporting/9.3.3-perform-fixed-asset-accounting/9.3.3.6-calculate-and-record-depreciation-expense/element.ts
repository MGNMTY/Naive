import { E9_3_3, E9_3_3_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Depreciation, DepreciationComputation, FinanceAgent, FixedAssetPolicyControl } from "../../../../shared/owed.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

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
