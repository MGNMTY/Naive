import { E9_9_2, E9_9_2_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ObligationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, TaxCompliance, TaxComplianceComputation } from "../../../../shared/owed.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10935, name: "Monitor tax compliance"
// APQC PCF 8.0, element 10935, definition: "Checking and correcting the tax policies according to the rules and regulations set by the organization."
// Ours, printed from the slots below, name: "Check the obligations on filing and paying tax on time"
// Ours, printed from the slots below, definition: "Check the obligations on filing and paying tax on time, so that the business does what it must about filing and paying tax on time, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record and the tax registration record. That it was kept is shown by the filing record and tax compliance, which activity 9.9.2.6 computes. What follows when it is not kept is stated by the obligation record. It starts when the journal entry record is written. It reads the obligation, filing, tax registration, journal entry and payment records. It is held to the obligation record. The finance agent performs it. It computes tax compliance."
export const e9_9_2_6: Element = {
  id: "9.9.2.6", level: 4, parent: E9_9_2,
  pcf_id: 10935,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("check", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "filing and paying tax on time" }, {
    says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    shown: proposed([{ record: Filing }, { computed: TaxComplianceComputation, from: E9_9_2_6 }], TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TaxCompliance, type: "computed", place: "inside", by: TaxComplianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Filing, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
