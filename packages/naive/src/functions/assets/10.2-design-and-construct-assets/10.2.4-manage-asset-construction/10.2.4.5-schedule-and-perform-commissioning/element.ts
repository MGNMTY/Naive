import { E10_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 21689, name: "Schedule and perform commissioning"
// APQC PCF 8.0, element 21689, definition: "Scheduling and performing commissioning activities to verify that constructed assets operate as intended, meet specified requirements, and are ready for handover, use, or operational acceptance."
// Ours, printed from the slots below, name: "Carry out the assessment of a finished asset before it is put to use"
// Ours, printed from the slots below, definition: "Carry out the assessment of a finished asset before it is put to use, so that whether a finished asset before it is put to use is good enough is known from evidence, and something is done about it. What is looked at is stated by the work order record. It is held against the construction plan record. The evidence is stated by the work order record. What was found is stated by the work order record. Who judges is stated by the construction plan record. What is done about it is stated by the work order record and the fixed asset record. It starts when a construction milestone is reached, an inspection falls due or a work order finishes. It reads the construction plan and work order records. It is held to the permit and decision rights records. The assets agent performs it. It writes the work order record."
export const e10_2_4_5: Element = {
  id: "10.2.4.5", level: 4, parent: E10_2_4,
  pcf_id: 21689,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: WorkOrder, words: "a finished asset before it is put to use" }, {
    of: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    against: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    found: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    by: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    next: proposed([{ record: WorkOrder }, { record: FixedAsset }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
