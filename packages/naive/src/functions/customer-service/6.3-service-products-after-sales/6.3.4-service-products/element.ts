import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { E6, E6_3, E6_3_4_4_4 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_2_1, E5_2_2 } from "../../../service-delivery/handles.ts";
import { CustomerServiceAgent, ServiceQuality, ServiceQualityComputation, ServiceResourcesRequest, ServiceScheduleDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../records/types/survey.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ProductServiceRequested = owed("product-service-requested", "trigger", "a request with no module yet", "a customer asks for service on a product");

// APQC PCF 8.0, element 10218, name: "Service products"
// APQC PCF 8.0, element 10218, definition: "Validating specific service requirements for individual customers. Determine and schedule resource to fulfill these requirements. Provide service to specific individual customers. Ensure the quality of service delivery. Suggested KPI"
// Ours, printed from the slots below, name: "Run the process for servicing a product for a customer who asks"
// Ours, printed from the slots below, definition: "Run the process for servicing a product for a customer who asks, so that servicing a product for a customer who asks comes out the same way each time, whoever does the work. What starts it is stated by the support case record. What it takes in is stated by the product record, the service offer record, the service engagement record and the team plan record. The steps are stated by the support policy record and the process record. The rules it is held to are stated by the support policy record and the decision rights record. What comes out is stated by the support case record and the service schedule record. Whether it goes right is seen from service quality, which task 6.3.4.4.4 computes. Who answers for it is stated by the process record. It starts when a customer asks for service on a product. It reads the support policy, product, service offer, service engagement, team plan and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case, survey, survey response and request records. It raises a service resources request. It computes service quality. It compiles service schedule."
export const e6_3_4: Element = {
  id: "6.3.4", level: 3, parent: E6_3,
  pcf_id: 10218,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "servicing a product for a customer who asks" }, {
    start: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Product }, { record: ServiceOffer }, { record: ServiceEngagement }, { record: TeamPlan }], TEMPLATE_DRAFT),
    steps: proposed([{ record: SupportPolicy }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ record: SupportPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: SupportCase }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ServiceQualityComputation, from: E6_3_4_4_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: ServiceScheduleDocument, type: "compiled", place: "inside" },
    { record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation },
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: ServiceResourcesRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: ProductServiceRequested }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill these requirements", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: proposed([{"to":E5_2_1,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
