import { E10_4_11, E10_4_11_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, DispositionDue, DispositionDueComputation, DispositionRouteDecision } from "../../../../shared/owed.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { WasteStream } from "../../../../../records/types/waste-stream.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 12184, name: "Recognize need to disposition hazardous materials/waste"
// APQC PCF 8.0, element 12184, definition: "Identifying and establishing approaches to dispose of hazardous materials/waste."
// Ours, printed from the slots below, name: "Update the assessment of each hazardous material near the date it must leave"
// Ours, printed from the slots below, definition: "Update the assessment of each hazardous material near the date it must leave, so that whether each hazardous material near the date it must leave is good enough is known from evidence, and something is done about it. What is looked at is stated by the hazardous substance record. It is held against the hazardous substance record. The evidence is stated by the hazardous substance record. What was found is stated by disposition due, which activity 10.4.11.5 computes. Who judges is stated by nothing, because the list is worked out from dates and amounts, and nobody judges it. What is done about it is stated by the disposition route decision. It starts when the hazardous substance record is written. It reads the hazardous substance and work order records. It is held to the hazardous waste and transport rules and decision rights records. The assets agent performs it. It writes the waste stream and work order records. It computes disposition due."
export const e10_4_11_5: Element = {
  id: "10.4.11.5", level: 4, parent: E10_4_11,
  pcf_id: 12184,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.36), content: proposed("update", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: HazardousSubstance, words: "each hazardous material near the date it must leave" }, {
    of: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    against: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    evidence: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    found: proposed({ computed: DispositionDueComputation, from: E10_4_11_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "the list is worked out from dates and amounts, and nobody judges it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: DispositionRouteDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DispositionDue, type: "computed", place: "inside", by: DispositionDueComputation },
    { record: WasteStream, type: "stored", place: "inside" },
    { record: WorkOrder, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
