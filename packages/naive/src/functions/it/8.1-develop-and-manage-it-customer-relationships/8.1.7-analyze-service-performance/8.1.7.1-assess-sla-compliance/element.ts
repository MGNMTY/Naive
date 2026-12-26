import { E8_1_7, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BreachActionDecision, ItAgent, ItServicePerformance, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20649, name: "Assess SLA compliance"
// APQC PCF 8.0, element 20649, definition: "Gather data from each service target defined in an SLA for a time segment or review period to evaluate an overall performance percentage."
// Ours, printed from the slots below, name: "Make the assessment of each IT service's record of keeping its promises"
// Ours, printed from the slots below, definition: "Make the assessment of each IT service's record of keeping its promises, so that whether each IT service's record of keeping its promises is good enough is known from evidence, and something is done about it. What is looked at is stated by the service record. It is held against the it service level record. The evidence is stated by the incident record and the service request record. What was found is stated by it service performance, which activity 8.1.7.1 computes. Who judges is stated by nothing, because code works out the result from the targets. What is done about it is stated by the breach action decision. It starts when a period ends or an IT service level is breached. It reads the it service level, incident and service request records. The IT agent performs it. It computes it service performance."
export const e8_1_7_1: Element = {
  id: "8.1.7.1", level: 4, parent: E8_1_7,
  pcf_id: 20649,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ServiceLevel, words: "each IT service's record of keeping its promises" }, {
    of: proposed({ record: Service }, TEMPLATE_DRAFT),
    against: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Incident }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the result from the targets" }, TEMPLATE_DRAFT),
    next: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItServicePerformance, type: "computed", place: "inside", by: ItServicePerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to evaluate an overall performance percentage", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
