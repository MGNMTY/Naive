import { E13_3_2_1, E13_3_2_1_1, E13_3_2_1_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DispositionDecision, QualityEvaluation, QualityEvaluationComputation, QualityPlan } from "../../../../../shared/owed.ts";
import { DataModel } from "../../../../../../records/types/data-model.record.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";

// APQC PCF 8.0, element 17485, name: "Record result(s)"
// APQC PCF 8.0, element 17485, definition: "Maintaining and recording the results of Test against the quality plan [17483] electronically and in standard formats. Assign ownership to a designated function or role."
// Ours, printed from the slots below, name: "Record the information about each test result"
// Ours, printed from the slots below, definition: "Record the information about each test result, so that anyone who may see it can rely on what is on record about each test result. What it says is stated by quality evaluation, which task 13.3.2.1.2 computes. Where it comes from is stated by the metric reading record and quality evaluation, which task 13.3.2.1.1 computes. What it is used for is stated by the disposition of a test result decision. That it is right is shown by nothing, because no record says how a stored test result is checked again. Who may see and change it is stated by the data model record. How long it is kept is stated by nothing, because no record says how long a test result is kept. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality characteristic, quality plan and metric reading records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_1_2: Element = {
  id: "13.3.2.1.2", level: 5, parent: E13_3_2_1,
  pcf_id: 17485,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.69), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: QualityEvaluation, words: "each test result" }, {
    holds: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, TEMPLATE_DRAFT),
    source: proposed([{ record: MetricReading }, { computed: QualityEvaluationComputation, from: E13_3_2_1_1 }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says how a stored test result is checked again" }, TEMPLATE_DRAFT),
    access: proposed({ record: DataModel }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a test result is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
