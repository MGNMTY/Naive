import { E13_3_2_1_1, E13_3_4, E13_3_4_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate, PolicyTemplate, ProcessTemplate, RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EqmsAssessmentComputation, QualityEvaluationComputation, QualityPlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";

// APQC PCF 8.0, element 17502, name: "Develop and document EQMS policies, procedures, standards, and measures"
// APQC PCF 8.0, element 17502, definition: "Setting the process limits. Gather required information. Align with other documents and processes. Define the document structure."
// Ours, printed from the slots below, name: "Write the policy on quality"
// Ours, printed from the slots below, definition: "Write the policy on quality, so that every case of quality is decided the same way, without asking each time. The rules are stated by the quality plan record. Whom and what they bind is stated by the quality plan record. The figures it fixes are stated by the quality plan record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from quality evaluation, which task 13.3.2.1.1 computes and the postmortem record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the design says a yearly review, but no record holds its date. Its other object is the process for following the quality policy, so that following the quality policy comes out the same way each time, whoever does the work. What starts it is stated by the quality plan record. What it takes in is stated by the quality plan record. The steps are stated by the quality plan record. The rules it is held to are stated by the quality plan record and the obligation record. What comes out is stated by the quality plan record. Whether it goes right is seen from eqms assessment, which activity 13.3.4.5 computes. Who answers for it is stated by the quality plan record. Its other object is each requirement of work done under the quality policy, so that whoever makes work done under the quality policy, and whoever checks it, mean the same thing by done. What must hold is stated by the quality plan record. Where it comes from is stated by the obligation record and the values record. What must meet it is stated by the process record. By when it must hold is stated by the quality plan record. That it holds is shown by quality evaluation, which task 13.3.2.1.1 computes. It is changed or dropped only by the decision rights record. Its other object is each metric of the keeping of the quality policy, so that how the keeping of the quality policy is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the quality plan record. What is measured is stated by the quality plan record. It is worked out by the quality plan record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the quality plan record. Who answers for it is stated by the quality plan record. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality characteristic, quality plan and obligation records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the metric, process and request records."
export const e13_3_4_4: Element = {
  id: "13.3.4.4", level: 4, parent: E13_3_4,
  pcf_id: 17502,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: QualityPlan, words: "quality" }, {
    rules: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    binds: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, { record: Postmortem }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the design says a yearly review, but no record holds its date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: QualityPlan, words: "following the quality policy" }, {
      start: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      uses: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      steps: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      rules: proposed([{ record: QualityPlan }, { record: Obligation }], TEMPLATE_DRAFT),
      result: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      watched: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
      owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    }),
    objectOf(RequirementTemplate, { of: QualityPlan, words: "work done under the quality policy" }, {
      must_hold: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      asked_by: proposed([{ record: Obligation }, { record: Values }], TEMPLATE_DRAFT),
      met_by: proposed({ record: Process }, TEMPLATE_DRAFT),
      due: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      check: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
    objectOf(MetricTemplate, { of: QualityPlan, words: "the keeping of the quality policy" }, {
      question: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      measured: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      calculation: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
      baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
      target: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: [
    { record: Metric, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Values, source: E13_3_4 },
    { ref: DecisionRights, source: E13_3_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
