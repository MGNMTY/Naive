import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_1_3_5 } from "../../../../handles.ts";
import { AccessAndRetentionDecision, JurisdictionControl, ProductsAgent, RegisterObligationsRequest } from "../../../../../shared/owed.ts";
import { Filing } from "../../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 12773, name: "Maintain records for regulatory agencies"
// APQC PCF 8.0, element 12773, definition: "Identifying steps and procedures to manage and regularly update the records for regulatory agencies. Updates will be made to safety procedures, identity and access management, software tools and applications, internal accessibility policies, internal quality parameters, etc."
// Ours, printed from the slots below, name: "Keep the information about a product that public bodies may ask to see"
// Ours, printed from the slots below, definition: "Keep the information about a product that public bodies may ask to see, so that anyone who may see it can rely on what is on record about a product that public bodies may ask to see. What it says is stated by the obligation record. Where it comes from is stated by the product record. What it is used for is stated by the obligation record and the filing record. That it is right is shown by the obligation record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the product record is written. It reads the product and obligation records. It is held to the jurisdiction record. The products agent performs it. It raises a request to register obligations."
export const e2_1_3_5_2: Element = {
  id: "2.1.3.5.2", level: 5, parent: E2_1_3_5,
  pcf_id: 12773,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.68), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Product, words: "a product that public bodies may ask to see" }, {
    holds: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed({ record: Product }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: Obligation }, { record: Filing }], TEMPLATE_DRAFT),
    correct: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterObligationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: JurisdictionControl, source: E2_1_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
