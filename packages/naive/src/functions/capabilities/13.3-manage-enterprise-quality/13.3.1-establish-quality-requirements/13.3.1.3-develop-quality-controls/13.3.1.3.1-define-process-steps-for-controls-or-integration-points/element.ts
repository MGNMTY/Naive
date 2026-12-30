import { E13_3_1_3, E13_3_2_1_1, E13_3_4_5 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EqmsAssessmentComputation, QualityEvaluationComputation, QualityPlan } from "../../../../../shared/owed.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";

// APQC PCF 8.0, element 17476, name: "Define process steps for controls (or integration points)"
// APQC PCF 8.0, element 17476, definition: "Establishing the steps for developing quality controls. Conduct Alpha testing. Have the product team conduct rework. Send the product/service for Beta testing, and carry on rework as needed."
// Ours, printed from the slots below, name: "Define the process for each quality check"
// Ours, printed from the slots below, definition: "Define the process for each quality check, so that each quality check comes out the same way each time, whoever does the work. What starts it is stated by the quality plan record. What it takes in is stated by the process record and the quality plan record. The steps are stated by the quality plan record. The rules it is held to are stated by the quality plan record. What comes out is stated by quality evaluation, which task 13.3.2.1.1 computes. Whether it goes right is seen from eqms assessment, which activity 13.3.4.5 computes. Who answers for it is stated by the quality plan record. It starts when the quality plan record is written. It reads the quality characteristic, quality plan and process records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality characteristic record."
export const e13_3_1_3_1: Element = {
  id: "13.3.1.3.1", level: 5, parent: E13_3_1_3,
  pcf_id: 17476,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: QualityPlan, words: "each quality check" }, {
    start: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Process }, { record: QualityPlan }], TEMPLATE_DRAFT),
    steps: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    result: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityCharacteristic, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
