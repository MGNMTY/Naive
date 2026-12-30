import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_2_1, E13_6_5, E13_8_5 } from "../../../capabilities/handles.ts";
import { E6_3 } from "../../handles.ts";
import { E12_4_4 } from "../../../external-relationships/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InformationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_2, E2_1_3, E2_1_4 } from "../../../products/handles.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { AccessAndRetentionDecision, CustomerServiceAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { Consent } from "../../../../records/types/consent.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const RegistrableUnitSold = owed("registrable-unit-sold", "trigger", "an event with no module yet", "a registrable unit is sold");
const CustomerRegisteredUnit = owed("customer-registered-unit", "trigger", "an event with no module yet", "a customer registers a unit");

// APQC PCF 8.0, element 20605, name: "Register products"
// APQC PCF 8.0, element 20605, definition: "Filing product registrations."
// Ours, printed from the slots below, name: "Record the information about which customer holds which unit of a product"
// Ours, printed from the slots below, definition: "Record the information about which customer holds which unit of a product, so that anyone who may see it can rely on what is on record about which customer holds which unit of a product. What it says is stated by the product registration record. Where it comes from is stated by the sales order record and the relationship record. What it is used for is stated by the support case record and the recall record. That it is right is shown by the sales order record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when a registrable unit is sold or a customer registers a unit. It reads the product, sales order, relationship and support case records. It is held to the consent record. The customer service agent performs it. It writes the product registration and customer account records."
export const e6_3_1: Element = {
  id: "6.3.1", level: 3, parent: E6_3,
  pcf_id: 20605,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ProductRegistration, words: "which customer holds which unit of a product" }, {
    holds: proposed({ record: ProductRegistration }, TEMPLATE_DRAFT),
    source: proposed([{ record: SalesOrder }, { record: Relationship }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: SupportCase }, { record: Recall }], TEMPLATE_DRAFT),
    correct: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ProductRegistration, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Consent, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RegistrableUnitSold },
    { kind: "event", ref: CustomerRegisteredUnit },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E2_1_2,"kind":"input"},{"to":E2_1_4,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E2_1_3,"kind":"input"},{"to":E13_6_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
