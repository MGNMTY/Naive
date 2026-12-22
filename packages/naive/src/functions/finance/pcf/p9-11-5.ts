// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9_2_4, E9_3_4, E9_11 } from "./handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { TaxTemplate } from "../../metamodel/head-nouns.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TariffClassificationDecision = owed("tariff-classification", "decision", "a decision kind with no module yet", "tariff classification");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoodsBookedToCrossBorder = owed("goods-booked-to-cross-border", "trigger", "an event with no module yet", "goods are booked to cross a border");

// APQC PCF 8.0, element 14093, name: "Calculate duty"
// APQC PCF 8.0, element 14093, definition: "Computing the excise duty to be paid during international trade."
// Ours, printed from the slots below, name: "Work out the taxes on goods that cross a border"
// Ours, printed from the slots below, definition: "Work out the taxes on goods that cross a border, so that the right tax on goods that cross a border is paid on time, and no more than is owed. Which authority it is owed to is stated by the customs declaration record. What it is worked out on is stated by the customs declaration record and the tariff classification decision. How much is owed is stated by the customs declaration record. When it is filed and paid is stated by nothing, because a customs declaration has no field for when the duty falls due. The figure is proved by the tariff classification decision and the purchase order record. The return is signed only by the decision rights record. It starts when goods are booked to cross a border. It reads the product, purchase order and supplier records. The finance agent performs it. It writes the customs declaration record."
export const e9_11_5: Element = {
  id: "9.11.5", level: 3, parent: E9_11,
  pcf_id: 14093,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TaxTemplate, { of: CustomsDeclaration, words: "goods that cross a border" }, {
    owed_to: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    base: proposed([{ record: CustomsDeclaration }, { decision: TariffClassificationDecision }], TEMPLATE_DRAFT),
    amount: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    due: proposed({ none: "a customs declaration has no field for when the duty falls due" }, TEMPLATE_DRAFT),
    proof: proposed([{ decision: TariffClassificationDecision }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomsDeclaration, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: GoodsBookedToCrossBorder }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_2_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
