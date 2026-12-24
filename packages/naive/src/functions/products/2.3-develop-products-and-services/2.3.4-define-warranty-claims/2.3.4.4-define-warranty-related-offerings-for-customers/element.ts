import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProductTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_4 } from "../../../handles.ts";
import { ProductsAgent, StakeholderProfile, WarrantyPolicy } from "../../../../shared/owed.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 20091, name: "Define warranty related offerings for customers"
// APQC PCF 8.0, element 20091, definition: "Informing customers about warranties that apply to promoted products or services."
// Ours, printed from the slots below, name: "Define each product or service in the range of warranties a customer can have"
// Ours, printed from the slots below, definition: "Define each product or service in the range of warranties a customer can have, so that the customers the range of warranties a customer can have is for get what they pay for, and the business earns from it. Which customers it is for is stated by the product record and the stakeholder profile record. What it does for them is stated by the warranty policy record. What it is made of is stated by the warranty policy record. What it costs them is stated by the warranty policy record and the validation pricing record. How it reaches them is stated by the product record. Whether it is being made, sold or withdrawn is stated by the warranty policy record. What it earns is seen from nothing, because no record says what a warranty brings in. It starts when a capability is about to launch or warranty claims cross a line. It reads the warranty policy, product, validation pricing and obligation records. It is held to the obligation record. The products agent performs it. It writes the warranty policy record."
export const e2_3_4_4: Element = {
  id: "2.3.4.4", level: 4, parent: E2_3_4,
  pcf_id: 20091,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProductTemplate, { of: WarrantyPolicy, words: "the range of warranties a customer can have" }, {
    for: proposed([{ record: Product }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    benefit: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    made_of: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    price: proposed([{ record: WarrantyPolicy }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    delivered: proposed({ record: Product }, TEMPLATE_DRAFT),
    stage: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    earns: proposed({ none: "no record says what a warranty brings in" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WarrantyPolicy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E2_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
