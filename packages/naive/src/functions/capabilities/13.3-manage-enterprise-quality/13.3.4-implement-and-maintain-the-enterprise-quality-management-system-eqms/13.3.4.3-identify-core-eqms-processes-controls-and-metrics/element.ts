import { E13_3_2_1_1, E13_3_4, E13_3_4_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate, MetricTemplate, ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EqmsAssessmentComputation, QualityEvaluationComputation, QualityPlan } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 17501, name: "Identify core EQMS processes, controls, and metrics"
// APQC PCF 8.0, element 17501, definition: "Recognizing and implementing the processes, controls, and metrics for maintenance of EQMS. Define the role of EQMS in failure mode and effects analysis, complaint handling, and advanced product quality planning. Establish the role of EQMS in evaluating metrics such as cost of quality, overall equipment effectiveness, on-time and complete shipments, percentage of products in compliance, and new product introductions."
// Ours, printed from the slots below, name: "Identify the process for work that quality depends on most"
// Ours, printed from the slots below, definition: "Identify the process for work that quality depends on most, so that work that quality depends on most comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the quality plan record. What comes out is stated by the process record. Whether it goes right is seen from eqms assessment, which activity 13.3.4.5 computes. Who answers for it is stated by the process record. Its other object is the controls on work that quality depends on most, so that a mistake or a fraud in work that quality depends on most is stopped, or seen soon after. The risk it holds down is stated by the quality plan record. What it checks or limits is stated by the quality plan record and the process record. It is performed by the quality plan record. When it runs is stated by the quality plan record. That it ran is shown by quality evaluation, which task 13.3.2.1.1 computes. What follows when it fails is stated by the postmortem record. Its other object is each metric of work that quality depends on most, so that how work that quality depends on most is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality characteristic, quality plan and postmortem records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the metric, process and request records."
export const e13_3_4_3: Element = {
  id: "13.3.4.3", level: 4, parent: E13_3_4,
  pcf_id: 17501,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "work that quality depends on most" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ControlTemplate, { of: QualityPlan, words: "work that quality depends on most" }, {
      risk: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      check: proposed([{ record: QualityPlan }, { record: Process }], TEMPLATE_DRAFT),
      by: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      when: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      evidence: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
      failed: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    }),
    objectOf(MetricTemplate, { of: Metric, words: "work that quality depends on most" }, {
      question: proposed({ record: Metric }, TEMPLATE_DRAFT),
      measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
      calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
      latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
      baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
      target: proposed({ record: Metric }, TEMPLATE_DRAFT),
      owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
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
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
