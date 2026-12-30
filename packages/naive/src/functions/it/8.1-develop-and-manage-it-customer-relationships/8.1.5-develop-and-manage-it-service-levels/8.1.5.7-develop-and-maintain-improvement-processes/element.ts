import { E8_1_5, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20640, name: "Develop and maintain improvement processes"
// APQC PCF 8.0, element 20640, definition: "Conveying the improvement opportunities for the business and level of IT services. Leverage the results obtained from the performance metrics of the business and IT service levels to identify and recognize any opportunities that would improve or enhance the efficiency of the business and IT service-level structure. Communicate these opportunities to management in order for the improvements to take effect."
// Ours, printed from the slots below, name: "Propose each change to an IT service that could serve people better"
// Ours, printed from the slots below, definition: "Propose each change to an IT service that could serve people better, so that an IT service that could serve people better is altered on purpose, and what depended on the old way still works. What is altered is stated by the service level record. Why it is made is stated by it service performance, which activity 8.1.7.1 computes, the incident record and the service request record. Whom and what it touches is stated by the service record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by it service performance, which activity 8.1.7.1 computes. It starts when the service record is written. It reads the service level, incident, service request, service and metric reading records. It is held to the decision rights record. The IT agent performs it. It writes the service level, change request, request and ranking records."
export const e8_1_5_7: Element = {
  id: "8.1.5.7", level: 4, parent: E8_1_5,
  pcf_id: 20640,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ServiceLevel, words: "an IT service that could serve people better" }, {
    from_to: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { record: Incident }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    touches: proposed({ record: Service }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Service, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify and recognize any opportunities that would improve or enhance the efficiency of the business and IT service - level structure", DEFINITION_CUE, 0.78),
  arrows: derived(readersOfWhatItWrites),
};
