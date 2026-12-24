import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_1_2, E5_4_3, E5_4_3_6 } from "../../../handles.ts";
import { EngagementCloseReportDocument, EngagementMargin, EngagementMarginComputation, HarvestKnowledgeRequest, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 20078, name: "Conduct service delivery/project review and evaluate success"
// APQC PCF 8.0, element 20078, definition: "Reviewing the entire service delivery process to evaluate the success of the project from beginning to end."
// Ours, printed from the slots below, name: "Review the performance of a finished service"
// Ours, printed from the slots below, definition: "Review the performance of a finished service, so that where a finished service falls short is seen while there is still time to act. What was expected is stated by the service engagement record. What happened is stated by the service engagement record and engagement margin, which activity 5.1.1.2 computes. How far apart the two are is engagement margin, which activity 5.1.1.2 computes. Why they differ is stated by the service engagement record. What is done about it is stated by the engagement close report record and a request to harvest knowledge that activity 5.4.3.6 raises. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement and engagement margin records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It compiles engagement close report."
export const e5_4_3_1: Element = {
  id: "5.4.3.1", level: 4, parent: E5_4_3,
  pcf_id: 20078,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: ServiceEngagement, words: "a finished service" }, {
    expected: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    happened: proposed([{ record: ServiceEngagement }, { computed: EngagementMarginComputation, from: E5_1_1_2 }], TEMPLATE_DRAFT),
    gap: proposed({ computed: EngagementMarginComputation, from: E5_1_1_2 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    answer: proposed([{ record: EngagementCloseReportDocument }, { request: HarvestKnowledgeRequest, raised_by: E5_4_3_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: EngagementCloseReportDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: EngagementMargin, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
