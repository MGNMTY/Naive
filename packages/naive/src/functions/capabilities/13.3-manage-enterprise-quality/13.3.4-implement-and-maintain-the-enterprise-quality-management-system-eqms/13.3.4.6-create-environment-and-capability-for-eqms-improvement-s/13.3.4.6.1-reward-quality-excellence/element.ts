import { E13_3_4_5, E13_3_4_6, E13_3_4_6_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CompensationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, CompensationPlan, EqmsAssessmentComputation, QualitySupportRequest } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../../../records/types/performance-assessment.record.ts";

// APQC PCF 8.0, element 17505, name: "Reward quality excellence"
// APQC PCF 8.0, element 17505, definition: "Provisioning rewards for achieving quality excellence. Provide monetary and nonmonetary rewards such as compensation, vacations, gift cards, and reimbursements to employees in in recognition of their services, efforts, and achievements in quality excellence."
// Ours, printed from the slots below, name: "Ask for the compensation for outstanding quality"
// Ours, printed from the slots below, definition: "Ask for the compensation for outstanding quality, so that people are paid fairly and on time for outstanding quality, in a way the business can afford. Who receives it is stated by a quality support request that task 13.3.4.6.1 raises. What is given, and how much, is stated by a quality support request that task 13.3.4.6.1 raises. What earns it is stated by the metric reading record and eqms assessment, which activity 13.3.4.5 computes. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when a reward for quality is given. It is approved only by the decision rights record. It starts when the metric reading record is written or the performance assessment record is written. It reads the metric reading and performance assessment records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_1: Element = {
  id: "13.3.4.6.1", level: 5, parent: E13_3_4_6,
  pcf_id: 17505,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: QualitySupportRequest, words: "outstanding quality" }, {
    who: proposed({ request: QualitySupportRequest, raised_by: E13_3_4_6_1 }, TEMPLATE_DRAFT),
    what: proposed({ request: QualitySupportRequest, raised_by: E13_3_4_6_1 }, TEMPLATE_DRAFT),
    for: proposed([{ record: MetricReading }, { computed: EqmsAssessmentComputation, from: E13_3_4_5 }], TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when a reward for quality is given" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: PerformanceAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
