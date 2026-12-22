// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_3 } from "./handles.ts";
import { E13_2_1, E13_6_5, E13_8_5 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E2_1_2, E2_1_3, E2_1_4 } from "../../products/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate } from "../../metamodel/head-nouns.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ConsentControl = owed("consent", "control", "a rule the function views name, with no module yet", "consent");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const ProductRegistration = owed("product-registration", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerRegisteredUnit = owed("customer-registered-unit", "trigger", "an event with no module yet", "a customer registers a unit");
const RegistrableUnitSold = owed("registrable-unit-sold", "trigger", "an event with no module yet", "a registrable unit is sold");

// APQC PCF 8.0, element 20605, name: "Register products"
// APQC PCF 8.0, element 20605, definition: "Filing product registrations."
// Ours, printed from the slots below, name: "Record the information about which customer holds which unit of a product"
// Ours, printed from the slots below, definition: "Record the information about which customer holds which unit of a product, so that anyone who may see it can rely on what is on record about which customer holds which unit of a product. What it says is stated by the product registration record. Where it comes from is stated by the sales order record and the relationship record. What it is used for is stated by the support case record and the recall record. That it is right is shown by the sales order record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when a registrable unit is sold or a customer registers a unit. It reads the product, sales order and relationship records. It is held to the consent record. The customer service agent performs it. It writes the product registration record."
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
  outputs: proposed([{ record: ProductRegistration, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ConsentControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RegistrableUnitSold },
    { kind: "event", ref: CustomerRegisteredUnit },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E2_1_2,"kind":"input"},{"to":E2_1_4,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E2_1_3,"kind":"input"},{"to":E13_6_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
