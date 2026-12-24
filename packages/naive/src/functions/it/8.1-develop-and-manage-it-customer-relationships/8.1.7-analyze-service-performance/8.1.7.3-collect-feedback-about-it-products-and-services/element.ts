import { E8_1_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItPerformanceReportDocument } from "../../../../shared/owed.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20647, name: "Collect feedback about IT products and services"
// APQC PCF 8.0, element 20647, definition: "Collecting customer feedback about IT products and services effectiveness based on overall satisfaction. The data is collected through surveys, customer responses, and feedbacks based on the delivered products/services."
// Ours, printed from the slots below, name: "Collect the feedback on IT services"
// Ours, printed from the slots below, definition: "Collect the feedback on IT services, so that what people think of IT services changes what the business does next. Who gave it is stated by the service request record and the support case record. What it is about is stated by the service request record and the support case record. What they said is stated by the service request record and the support case record. What it adds up to is stated by the IT performance report record. What was done with it is stated by the service request record and the support case record. It starts when a period ends or an IT service level is breached. It reads the service request and support case records. The IT agent performs it. It compiles IT performance report."
export const e8_1_7_3: Element = {
  id: "8.1.7.3", level: 4, parent: E8_1_7,
  pcf_id: 20647,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FeedbackTemplate, { of: Service, words: "IT services" }, {
    from: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    about: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    says: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    means: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
