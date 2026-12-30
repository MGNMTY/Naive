import { E13_3_1_3, E13_3_2_2_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityEvaluationComputation, QualityPlan } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";

// APQC PCF 8.0, element 17477, name: "Define sampling plan"
// APQC PCF 8.0, element 17477, definition: "Establishing a detailed summary including measures, on which material, in what manner, and by whom. Identify the parameters to be measured, the range of possible values, and the required resolution. Provide a sampling scheme that details how and when samples will be taken. Select sample sizes. Assign roles and responsibilities."
// Ours, printed from the slots below, name: "Set the design of the sample that a quality check tests"
// Ours, printed from the slots below, definition: "Set the design of the sample that a quality check tests, so that whoever makes the sample that a quality check tests knows what to make, and it does what it is for once made. What it must do is stated by the quality plan record. Its parts, and how they fit, are stated by the quality plan record. How it behaves in use is stated by the quality plan record. What it must stay within is stated by the quality plan record. Why this was chosen is stated by nothing, because no record says why this sample was chosen and not a larger or smaller one. That it works is shown by quality evaluation, which task 13.3.2.2.1 computes. It is approved only by the decision rights record. It starts when the quality plan record is written. It reads the quality characteristic, quality plan and process records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality characteristic record."
export const e13_3_1_3_2: Element = {
  id: "13.3.1.3.2", level: 5, parent: E13_3_1_3,
  pcf_id: 17477,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: QualityPlan, words: "the sample that a quality check tests" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    made_of: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    behaves: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this sample was chosen and not a larger or smaller one" }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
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
