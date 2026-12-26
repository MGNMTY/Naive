import { E13_3_1, E13_3_2_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DispositionDecision, QualityEvaluationComputation, QualityPlan } from "../../../../shared/owed.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 17475, name: "Develop quality controls"
// APQC PCF 8.0, element 17475, definition: "Developing controls for managing the quality of enterprise. Define the process steps for quality controls and the sampling plan. Identify the tools and methods to measure quality. Define the competencies required."
// Ours, printed from the slots below, name: "Develop the controls on the quality of a product or a process"
// Ours, printed from the slots below, definition: "Develop the controls on the quality of a product or a process, so that a mistake or a fraud in the quality of a product or a process is stopped, or seen soon after. The risk it holds down is stated by the quality plan record. What it checks or limits is stated by the quality plan record. It is performed by the quality plan record. When it runs is stated by the quality plan record. That it ran is shown by quality evaluation, which task 13.3.2.1.1 computes. What follows when it fails is stated by the disposition of a test result decision and the postmortem record. It starts when the quality plan record is written. It reads the quality characteristic, quality plan, process, requirement and obligation records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality characteristic and metric records."
export const e13_3_1_3: Element = {
  id: "13.3.1.3", level: 4, parent: E13_3_1,
  pcf_id: 17475,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ControlTemplate, { of: QualityPlan, words: "the quality of a product or a process" }, {
    risk: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
    failed: proposed([{ decision: DispositionDecision }, { record: Postmortem }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: QualityCharacteristic, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
