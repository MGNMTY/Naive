import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_1, E5_1_1_4 } from "../../../handles.ts";
import { DeliveryDirectionDecision, ProductSatisfactionComputation, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../records/types/survey.record.ts";

const DeliverySatisfactionSurveyRequest = owed("delivery-satisfaction-survey", "request", "a request kind with no module yet", "delivery satisfaction survey");

// APQC PCF 8.0, element 20031, name: "Solicit feedback from customer on service delivery satisfaction"
// APQC PCF 8.0, element 20031, definition: "Engaging the customer post delivery to gauge the effectiveness of services rendered in order to improve on key delivery functions going forward."
// Ours, printed from the slots below, name: "Ask for the feedback on a service a customer has just received"
// Ours, printed from the slots below, definition: "Ask for the feedback on a service a customer has just received, so that what people think of a service a customer has just received changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by a delivery satisfaction survey request that activity 5.1.1.4 raises and the service engagement record. What they said is stated by the survey response record. What it adds up to is stated by product satisfaction, which activity 6.5.3.4 computes. What was done with it is stated by the delivery direction decision. It starts when a service offer is first approved, a governance review falls due or shortfalls form a pattern. It reads the service engagement and survey records. It is held to the decision rights record. The service delivery agent performs it. It raises a delivery satisfaction survey request."
export const e5_1_1_4: Element = {
  id: "5.1.1.4", level: 4, parent: E5_1_1,
  pcf_id: 20031,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.37), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: ServiceEngagement, words: "a service a customer has just received" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed([{ request: DeliverySatisfactionSurveyRequest, raised_by: E5_1_1_4 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: ProductSatisfactionComputation }, TEMPLATE_DRAFT),
    answer: proposed({ decision: DeliveryDirectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliverySatisfactionSurveyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Survey, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
