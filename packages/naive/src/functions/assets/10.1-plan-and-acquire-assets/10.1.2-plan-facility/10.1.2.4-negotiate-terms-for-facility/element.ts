import { E10_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PropertySelectionDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../../../records/types/property-option.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 10961, name: "Negotiate terms for facility"
// APQC PCF 8.0, element 10961, definition: "Discussing the terms and conditions of facilities to be occupied according to the business requirements and availability of budgets."
// Ours, printed from the slots below, name: "Negotiate the agreement on the rent and terms of the chosen place"
// Ours, printed from the slots below, definition: "Negotiate the agreement on the rent and terms of the chosen place, so that each side knows what it promised about the rent and terms of the chosen place, and can hold the other to it. Who is bound is stated by the lease record. What each side must do is stated by the lease record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the lease record. Whether it is kept is seen from the spend register record. What follows when it is not kept is stated by the lease record. It starts when the property selection decision is taken or the property option record is written. It reads the property selection and property option records. It is held to the decision rights record. The founder performs it. It writes the lease record."
export const e10_1_2_4: Element = {
  id: "10.1.2.4", level: 4, parent: E10_1_2,
  pcf_id: 10961,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.41), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: Lease, words: "the rent and terms of the chosen place" }, {
    parties: proposed({ record: Lease }, TEMPLATE_DRAFT),
    promises: proposed({ record: Lease }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: Lease }, TEMPLATE_DRAFT),
    kept: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    broken: proposed({ record: Lease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Lease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertySelectionDecision, place: "inside" },
    { record: PropertyOption, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
