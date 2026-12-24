import { E6_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10320, name: "Confirm specific service requirements for individual customer"
// APQC PCF 8.0, element 10320, definition: "Acquiring or soliciting information about specific service requirements for individual customers through the customer service function. Obtain information about customer specific requests, process these requests, and create customer profiles to generate a service order."
// Ours, printed from the slots below, name: "Confirm each requirement of the service one customer needs"
// Ours, printed from the slots below, definition: "Confirm each requirement of the service one customer needs, so that whoever makes the service one customer needs, and whoever checks it, mean the same thing by done. What must hold is stated by the support case record. Where it comes from is stated by the support case record and the relationship record. What must meet it is stated by the service offer record. By when it must hold is stated by the support policy record. That it holds is shown by the support case record and the survey response record. It is changed or dropped by nothing, because no record says who may change what a customer asked for. It starts when a customer asks for service on a product. It reads the support case, support policy, product, service offer and relationship records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_4_1: Element = {
  id: "6.3.4.1", level: 4, parent: E6_3_4,
  pcf_id: 10320,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: SupportCase, words: "the service one customer needs" }, {
    must_hold: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    check: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may change what a customer asked for" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
