import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_2, E11_2_2_7 } from "../../../handles.ts";
import { CompliancePosition, ComplianceScorecard, ComplianceScorecardComputation, RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 19595, name: "Compile and communicate compliance scorecard(s)"
// APQC PCF 8.0, element 19595, definition: "Creating a graphical representation of metrics in order to communicate the general health of the organization in relation to risk and compliancy."
// Ours, printed from the slots below, name: "Work out each metric of the business's compliance with the law"
// Ours, printed from the slots below, definition: "Work out each metric of the business's compliance with the law, so that how the business's compliance with the law is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record, the obligation record and the control test record. It is worked out by compliance scorecard, which activity 11.2.2.7 computes. The latest reading is compliance scorecard, which activity 11.2.2.7 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the compliance position record is written or the control test record is written. It reads the compliance position and control test records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the metric reading record. It computes compliance scorecard."
export const e11_2_2_7: Element = {
  id: "11.2.2.7", level: 4, parent: E11_2_2,
  pcf_id: 19595,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: ComplianceScorecardComputation, words: "the business's compliance with the law" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Metric }, { record: Obligation }, { record: ControlTest }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: ComplianceScorecardComputation, from: E11_2_2_7 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ComplianceScorecardComputation, from: E11_2_2_7 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ComplianceScorecard, type: "computed", place: "inside", by: ComplianceScorecardComputation }, { record: MetricReading, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompliancePosition, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("communicate the general health of the organization in relation to risk", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
