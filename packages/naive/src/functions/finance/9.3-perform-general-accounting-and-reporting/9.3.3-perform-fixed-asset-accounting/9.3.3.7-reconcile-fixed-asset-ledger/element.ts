import { E9_3_2_8, E9_3_3, E9_3_3_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Depreciation, DepreciationComputation, FinanceAgent, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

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
