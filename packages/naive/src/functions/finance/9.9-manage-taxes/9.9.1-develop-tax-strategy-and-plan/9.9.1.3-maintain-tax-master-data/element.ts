import { E9_9_1, E9_9_2_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, ObligationRequest, TaxComplianceComputation, TaxReturnDocument } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10929, name: "Maintain tax master data"
// APQC PCF 8.0, element 10929, definition: "Maintaining a master file about the rational analysis of a financial condition or plan from a tax perspective in order to align financial goals through efficient tax planning."
// Ours, printed from the slots below, name: "Keep the information about where the business is registered for tax"
// Ours, printed from the slots below, definition: "Keep the information about where the business is registered for tax, so that anyone who may see it can rely on what is on record about where the business is registered for tax. What it says is stated by the tax registration record. Where it comes from is stated by the obligation record and the tax registration record. What it is used for is stated by the tax return record. That it is right is shown by tax compliance, which activity 9.9.2.6 computes. Who may see and change it is stated by nothing, because no record says who may see or change a tax registration. How long it is kept is stated by nothing, because a tax registration has no field for how long it is kept. It starts when the decision record record is written. It reads the decision record, ownership, people, customer account and obligation records. It is held to the decision rights record. The finance agent performs it. It writes the tax registration record. It raises a request to record the obligation a tax registration creates."
export const e9_9_1_3: Element = {
  id: "9.9.1.3", level: 4, parent: E9_9_1,
  pcf_id: 10929,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: TaxRegistration, words: "where the business is registered for tax" }, {
    holds: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    source: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    used_for: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    correct: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may see or change a tax registration" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "a tax registration has no field for how long it is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TaxRegistration, type: "stored", place: "inside" },
    { record: ObligationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: People, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("a tax perspective in order to align financial goals through efficient tax planning", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
