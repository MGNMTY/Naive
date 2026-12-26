import { E13_8_10 } from "../../../capabilities/handles.ts";
import { E9_11, E9_11_8 } from "../../handles.ts";
import { E3_1_2 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FinanceAgent, TariffClassificationDecision } from "../../../shared/owed.ts";
import { E1_2_3, E1_2_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { CustomsDeclaration } from "../../../../records/types/customs-declaration.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";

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
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: AuthorityNotice, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ProductFirstShippedAbroad }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E9_11_8,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
