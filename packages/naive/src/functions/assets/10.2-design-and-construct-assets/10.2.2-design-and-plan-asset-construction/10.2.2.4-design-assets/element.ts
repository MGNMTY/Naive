import { E10_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApproveBuildDecision, AssetsAgent, BuildingCodesControl, CapitalPlan, PropertyStrategy } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19222, name: "Design assets"
// APQC PCF 8.0, element 19222, definition: "Designing assets to meet organizational needs as well as ensuring that the asset adheres to all national, regional, and local construction codes."
// Ours, printed from the slots below, name: "Draw up the design of the thing to be built"
// Ours, printed from the slots below, definition: "Draw up the design of the thing to be built, so that whoever makes the thing to be built knows what to make, and it does what it is for once made. What it must do is stated by the property strategy record and the capital plan record. Its parts, and how they fit, are stated by the construction plan record. How it behaves in use is stated by the construction plan record. What it must stay within is stated by the permit record. Why this was chosen is stated by nothing, because the construction plan keeps the design chosen, and not why it was chosen over another. That it works is shown by the work order record. It is approved only by the approve build decision. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the capital plan, property strategy, fixed asset and product records. It is held to the building codes and the permits the authority sets record. The assets agent performs it. It writes the construction plan record."
export const e10_2_2_4: Element = {
  id: "10.2.2.4", level: 4, parent: E10_2_2,
  pcf_id: 19222,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ConstructionPlan, words: "the thing to be built" }, {
    does: proposed([{ record: PropertyStrategy }, { record: CapitalPlan }], TEMPLATE_DRAFT),
    made_of: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    behaves: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: Permit }, TEMPLATE_DRAFT),
    why: proposed({ none: "the construction plan keeps the design chosen, and not why it was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: ApproveBuildDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: PropertyStrategy, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: BuildingCodesControl, source: E10_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet organizational needs as well", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
