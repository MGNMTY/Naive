import { E8_7_5, E8_7_5_10 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSupportModelDecision, SupportDemand, SupportDemandComputation } from "../../../../shared/owed.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20904, name: "Monitor IT service support performance"
// APQC PCF 8.0, element 20904, definition: "Defining methodology and frequency of assessment for measuring and monitoring performance of various processes and activities of IT service support against standard set goals."
// Ours, printed from the slots below, name: "Watch the performance of IT support"
// Ours, printed from the slots below, definition: "Watch the performance of IT support, so that where IT support falls short is seen while there is still time to act. What was expected is stated by the support policy record. What happened is stated by the support case record and the service request record. How far apart the two are is support demand, which activity 8.7.5.10 computes. Why they differ is stated by the support case record and the postmortem record. What is done about it is stated by the IT support model decision. It starts when the service record is written or the incident record is written. It reads the support case, service request, support policy, service and incident records. The IT agent performs it. It writes the metric and request records. It computes support demand."
export const e8_7_5_10: Element = {
  id: "8.7.5.10", level: 4, parent: E8_7_5,
  pcf_id: 20904,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.45), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SupportPolicy, words: "IT support" }, {
    expected: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    gap: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    causes: proposed([{ record: SupportCase }, { record: Postmortem }], TEMPLATE_DRAFT),
    answer: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Service, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
