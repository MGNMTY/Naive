import { E9_1_4, E9_1_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CostDriverMeasuresComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 10778, name: "Determine key cost drivers"
// APQC PCF 8.0, element 10778, definition: "Defining cost drivers for a particular activity."
// Ours, printed from the slots below, name: "Set the classification of causes of cost"
// Ours, printed from the slots below, definition: "Set the classification of causes of cost, so that two people put the same causes of cost in the same group. The groups are stated by the ledger account record. Which group is part of which is stated by nothing, because cost drivers are held as one flat list, with none under another. What puts a thing in a group is stated by nothing, because no record says how to tell which driver a cost follows. Who relies on it is stated by cost driver measures, which activity 9.1.4.2 computes. It is changed only by the permission record. It starts when the intake of a new business is finished, the monthly spend review falls due or a new recurring charge appears on a money account. It reads the ledger account, journal entry and spend register records. It is held to the decision rights record. The finance agent performs it. It writes the ledger account record."
export const e9_1_4_1: Element = {
  id: "9.1.4.1", level: 4, parent: E9_1_4,
  pcf_id: 10778,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: LedgerAccount, words: "causes of cost" }, {
    groups: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    order: proposed({ none: "cost drivers are held as one flat list, with none under another" }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how to tell which driver a cost follows" }, TEMPLATE_DRAFT),
    used_by: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LedgerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
