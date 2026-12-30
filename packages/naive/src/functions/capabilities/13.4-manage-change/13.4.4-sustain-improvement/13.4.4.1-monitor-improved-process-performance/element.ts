import { E13_4_4, E13_4_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan, SustainedPerformance, SustainedPerformanceComputation } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11164, name: "Monitor improved process performance"
// APQC PCF 8.0, element 11164, definition: "Monitoring the performance of improved business processes. Track the key performance indicators of the upgraded processes in order to gauge its contribution to the desired change. Expedite through the use of business process management software."
// Ours, printed from the slots below, name: "Watch the performance of a process after it has been improved"
// Ours, printed from the slots below, definition: "Watch the performance of a process after it has been improved, so that where a process after it has been improved falls short is seen while there is still time to act. What was expected is stated by the metric record and the change plan record. What happened is stated by the metric reading record. How far apart the two are is sustained performance, which activity 13.4.4.1 computes. Why they differ is stated by the postmortem record. What is done about it is stated by the change plan record and the postmortem record. It starts when adoption of a change is reached or a review date in the change plan arrives. It reads the organizational change, change plan and metric reading records. The capabilities agent performs it. It writes the metric, metric reading and request records. It computes sustained performance."
export const e13_4_4_1: Element = {
  id: "13.4.4.1", level: 4, parent: E13_4_4,
  pcf_id: 11164,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SustainedPerformance, words: "a process after it has been improved" }, {
    expected: proposed([{ record: Metric }, { record: ChangePlan }], TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: SustainedPerformanceComputation, from: E13_4_4_1 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ChangePlan }, { record: Postmortem }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SustainedPerformance, type: "computed", place: "inside", by: SustainedPerformanceComputation },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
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
  purpose: proposed("gauge its contribution to the desired change", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
