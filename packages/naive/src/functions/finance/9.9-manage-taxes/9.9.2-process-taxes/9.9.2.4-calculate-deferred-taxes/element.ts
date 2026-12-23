import { E9_9_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TaxTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, FixedAssetTaxScheduleDocument } from "../../../../shared/owed.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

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
