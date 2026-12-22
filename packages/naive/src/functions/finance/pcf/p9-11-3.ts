// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9_11, E9_11_8 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E3_1_2 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_2_3, E1_2_7 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate } from "../../metamodel/head-nouns.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TariffClassificationDecision = owed("tariff-classification", "decision", "a decision kind with no module yet", "tariff classification");
const RecordClassificationRequest = owed("record-classification", "request", "a request kind with no module yet", "record the tariff classification on the product");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProductFirstShippedAbroad = owed("product-first-shipped-abroad", "trigger", "an event with no module yet", "a product is first shipped across a border");

// APQC PCF 8.0, element 14092, name: "Classify products"
// APQC PCF 8.0, element 14092, definition: "Systematically categorizing products/services for their suitability to international trade. Create classes and categories for demarcating the types of products suitable for international trade. Study requisite national and international standards and the adherence of the organization's portfolio of offerings to these."
// Ours, printed from the slots below, name: "Decide the classification of goods that customs must tax"
// Ours, printed from the slots below, definition: "Decide the classification of goods that customs must tax, so that two people put the same goods that customs must tax in the same group. The groups are stated by the tariff classification decision. Which group is part of which is stated by nothing, because the design keeps each product's code and not the list the codes come from. What puts a thing in a group is stated by the tariff classification decision. Who relies on it is stated by the customs declaration record. It is changed only by the decision rights record. It starts when a product is first shipped across a border. It reads the product, supplier and purchase order records. The finance agent performs it. It records the tariff classification decision. It raises a request to record the tariff classification on the product."
export const e9_11_3: Element = {
  id: "9.11.3", level: 3, parent: E9_11,
  pcf_id: 14092,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Product, words: "goods that customs must tax" }, {
    groups: proposed({ decision: TariffClassificationDecision }, TEMPLATE_DRAFT),
    order: proposed({ none: "the design keeps each product's code and not the list the codes come from" }, TEMPLATE_DRAFT),
    test: proposed({ decision: TariffClassificationDecision }, TEMPLATE_DRAFT),
    used_by: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TariffClassificationDecision, type: "stored", place: "inside" },
    { record: RecordClassificationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ProductFirstShippedAbroad }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E9_11_8,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
