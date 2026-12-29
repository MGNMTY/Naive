import { E10_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19233, name: "Augment existing assets"
// APQC PCF 8.0, element 19233, definition: "Modifying existing assets to align with the changing needs of the organization. Be aware of any construction codes and permits that need to be addressed."
// Ours, printed from the slots below, name: "Build each change to a building, room or machine already in use"
// Ours, printed from the slots below, definition: "Build each change to a building, room or machine already in use, so that a building, room or machine already in use is altered on purpose, and what depended on the old way still works. What is altered is stated by the work order record. Why it is made is stated by the construction plan record. Whom and what it touches is stated by the fixed asset record. What could go wrong is stated by the risk record. How it is undone is stated by nothing, because no record says how finished building work would be undone. It is approved only by the decision rights record. That it took hold is shown by the work order record. It starts when the construction plan record is written. It reads the construction plan, permit and fixed asset records. It is held to the permit record. The assets agent performs it. It writes the work order record."
export const e10_2_3_4: Element = {
  id: "10.2.3.4", level: 4, parent: E10_2_3,
  pcf_id: 19233,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: FixedAsset, words: "a building, room or machine already in use" }, {
    from_to: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    reason: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    touches: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how finished building work would be undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to align with the changing needs of the organization", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
