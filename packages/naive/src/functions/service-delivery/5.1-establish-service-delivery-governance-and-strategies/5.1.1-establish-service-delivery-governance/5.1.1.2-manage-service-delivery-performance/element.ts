import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_1, E5_1_1_2, E5_3_4 } from "../../../handles.ts";
import { DeliveryDirectionDecision, EngagementMargin, EngagementMarginComputation, RemedyRequest, ServiceDeliveryAgent, ServicePerformance, ServicePerformanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ServiceRun } from "../../../../../records/types/service-run.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 20029, name: "Manage service delivery performance"
// APQC PCF 8.0, element 20029, definition: "Conducting and implementing performance measures to ensure successful delivery of service to the customer."
// Ours, printed from the slots below, name: "Manage the performance of each service offered"
// Ours, printed from the slots below, definition: "Manage the performance of each service offered, so that where each service offered falls short is seen while there is still time to act. What was expected is stated by the service level record. What happened is stated by service performance, which process 5.3.4 computes and engagement margin, which activity 5.1.1.2 computes. How far apart the two are is service performance, which process 5.3.4 computes. Why they differ is stated by the service run record. What is done about it is stated by the delivery direction decision and a remedy request that process 5.3.4 raises. It starts when a service offer is first approved, a governance review falls due or shortfalls form a pattern. It reads the service offer, service engagement, service performance, spend register and timesheet records. It is held to the decision rights record. The service delivery agent performs it. It writes the service level record. It computes engagement margin."
export const e5_1_1_2: Element = {
  id: "5.1.1.2", level: 4, parent: E5_1_1,
  pcf_id: 20029,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: ServiceOffer, words: "each service offered" }, {
    expected: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    happened: proposed([{ computed: ServicePerformanceComputation, from: E5_3_4 }, { computed: EngagementMarginComputation, from: E5_1_1_2 }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ServiceRun }, TEMPLATE_DRAFT),
    answer: proposed([{ decision: DeliveryDirectionDecision }, { request: RemedyRequest, raised_by: E5_3_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: EngagementMargin, type: "computed", place: "inside", by: EngagementMarginComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServicePerformance, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Timesheet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure successful delivery of service to the customer", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
