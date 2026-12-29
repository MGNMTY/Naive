import { E8_1_7_1, E8_2_4, E8_2_4_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItPerformance, ItPerformanceComputation, ItServicePerformanceComputation, ServiceManagementStrategyDecision } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20681, name: "Monitor and report IT performance"
// APQC PCF 8.0, element 20681, definition: "Supervising, analyzing, and reporting performance of information technology to ensure they are on-course and on-schedule in meeting the organizational objectives and performance targets."
// Ours, printed from the slots below, name: "Watch the performance of the work of running IT services"
// Ours, printed from the slots below, definition: "Watch the performance of the work of running IT services, so that where the work of running IT services falls short is seen while there is still time to act. What was expected is stated by the service management strategy decision and the goal record. What happened is stated by the service record and it service performance, which activity 8.1.7.1 computes. How far apart the two are is it performance, which activity 8.2.4.7 computes. Why they differ is stated by the incident record. What is done about it is stated by the service management strategy decision. It starts when the service management strategy decision is taken, the service record is written or the goal record is written. It reads the service management strategy, service and goal records. It is held to the decision rights and venture phase records. The IT agent performs it. It computes it performance."
export const e8_2_4_7: Element = {
  id: "8.2.4.7", level: 4, parent: E8_2_4,
  pcf_id: 20681,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ServiceManagementStrategyDecision, words: "the work of running IT services" }, {
    expected: proposed([{ decision: ServiceManagementStrategyDecision }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Service }, { computed: ItServicePerformanceComputation, from: E8_1_7_1 }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ItPerformanceComputation, from: E8_2_4_7 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceManagementStrategyDecision, place: "inside" },
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure they are on - course", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
