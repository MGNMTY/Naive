import { E9_4_2, E9_4_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalProjectSpend, CapitalProjectSpendComputation, FinanceAgent, RegisterAssetRequest } from "../../../../shared/owed.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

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
