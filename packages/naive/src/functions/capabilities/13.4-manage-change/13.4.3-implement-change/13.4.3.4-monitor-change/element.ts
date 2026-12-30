import { E13_4_3, E13_4_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangeAdoption, ChangeAdoptionComputation, ChangePlan } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";

// APQC PCF 8.0, element 11163, name: "Monitor change"
// APQC PCF 8.0, element 11163, definition: "Monitoring activities in the change process in order to assess the performance of individual agents and the process as a whole. Oversee the implementation of activities needed for effectuating the change. Track the pace, impact, enthusiasm, reaction, and feedback over the change process."
// Ours, printed from the slots below, name: "Watch the performance of a change under way"
// Ours, printed from the slots below, definition: "Watch the performance of a change under way, so that where a change under way falls short is seen while there is still time to act. What was expected is stated by the metric record and the change plan record. What happened is stated by the metric reading record. How far apart the two are is change adoption, which activity 13.4.3.4 computes. Why they differ is stated by the change plan record. What is done about it is stated by the change plan record. It starts when the organizational change record is written. It reads the organizational change, change plan and metric reading records. It is held to the decision rights record. The capabilities agent performs it. It writes the metric reading, project stakeholder register and project records. It computes change adoption."
export const e13_4_3_4: Element = {
  id: "13.4.3.4", level: 4, parent: E13_4_3,
  pcf_id: 11163,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ChangeAdoption, words: "a change under way" }, {
    expected: proposed([{ record: Metric }, { record: ChangePlan }], TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    answer: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ChangeAdoption, type: "computed", place: "inside", by: ChangeAdoptionComputation },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
  ],
  output_types: ["computed", "stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("assess the performance of individual agents", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
