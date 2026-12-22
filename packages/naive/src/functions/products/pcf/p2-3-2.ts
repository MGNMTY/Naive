// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1_1, E2_2_3, E2_3, E2_3_1, E2_3_2 } from "./handles.ts";
import { E13_4_1, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E8_5_1 } from "../../it/pcf/handles.ts";
import { E3_2_3, E3_2_6, E3_3_6, E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { E4_1_1 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PreRegistrationBeforeResultsControl } from "../../metamodel/owed-controls.ts";
import { ContinueChangeOrStopDecision } from "../../metamodel/owed-decisions.ts";
import { ProductMarketFit, Relationship, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { RecordMarketTestRequest } from "../../metamodel/owed-requests.ts";
import { ProductsAgent } from "../../metamodel/owed-roles.ts";
import { CapabilityPrototypeWorking } from "../../metamodel/owed-triggers.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../records/types/market-study.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../records/types/validation-plan.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 19996, name: "Test market for new or revised products and services"
// APQC PCF 8.0, element 19996, definition: "Expanding on the marketplace analysis that took place earlier in the product development lifecycle by testing the market against offerings. The results from this in- depth analysis will help the organization finalize product/service characteristics and technical requirements and also identify any needed changes in the manufacturing and delivery processes that support market delivery. To prepare a detailed market study that accounts for any changes in the global environment, the organization may want to conduct a series of interviews, workshops, and focus groups with potential and existing customers."
export const e2_3_2: Element = {
  id: "2.3.2", level: 3, parent: E2_3,
  pcf_id: 19996,
  verb: { generic: hole("not derived yet"), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: RecordMarketTestRequest, type: "stored", place: "inside" },
    { record: ContinueChangeOrStopDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationPlan, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MarketStudy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PreRegistrationBeforeResultsControl, source: E2 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CapabilityPrototypeWorking }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("this in- depth analysis will help the organization finalize product / service characteristics", DEFINITION_CUE, 0.93),
  arrows: proposed([{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E13_4_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10093, name: "Prepare detailed market study"
// APQC PCF 8.0, element 10093, definition: "Composing a detailed study of the market ecosystem in light of new products/services. Conduct a detailed analysis of the targeted market(s) in order to Introduce new products/services [10077]. Examine the competition, market size and growth rate, market trends, customer segments and their characteristics, market influencers, distribution channels, and profitability. Enlist in-house marketing and/or solutioning teams, or outsource to specialized professional services agencies."
export const e2_3_2_1: Element = {
  id: "2.3.2.1", level: 4, parent: E2_3_2,
  pcf_id: 10093,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ContinueChangeOrStopDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Opportunity, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10094, name: "Conduct customer tests and interviews"
// APQC PCF 8.0, element 10094, definition: "Conducting both qualitative and quantitative studies to determine the fit between the newly developed products/services and the customers. Conduct external tests of the new product/service, and then refine them to maximize the customer uptake. Gather feedback from prospective customers and targeted populations by conducting surveys, focus groups, interviews, and detailed studies. Enlist professional services such as public relations or market research organizations."
export const e2_3_2_2: Element = {
  id: "2.3.2.2", level: 4, parent: E2_3_2,
  pcf_id: 10094,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.57), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RecordMarketTestRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationPlan, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PreRegistrationBeforeResultsControl, source: E2_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine the fit between the newly developed products / services and the customers", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10095, name: "Finalize product/service characteristics and business cases"
// APQC PCF 8.0, element 10095, definition: "Finalizing the characteristics of new products/services by appropriately weighing feedback from prospective customers against a cost-benefit analysis in order to produce a profitable business proposition. Refine the attributes of the newly developed products/services, in light of the feedback and insights collected during Conduct customer tests and interviews [10094]. Revisit the high-level business case to justify the resources assigned to the product/service project against the anticipated benefits."
export const e2_3_2_3: Element = {
  id: "2.3.2.3", level: 4, parent: E2_3_2,
  pcf_id: 10095,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.53), content: proposed("finalize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: ContinueChangeOrStopDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PreRegistrationBeforeResultsControl, source: E2_3_2 },
    { ref: DecisionRights, source: E2_3_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to justify the resources assigned to the product / service project against the anticipated benefits", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10096, name: "Finalize technical requirements"
// APQC PCF 8.0, element 10096, definition: "Reassessing the technical requirements in light of the final product/service attributes. Revisit the technical assessment to revalidate the organization's capacity for progressing with new product/service projects, in light of the revised product/service characteristics."
export const e2_3_2_4: Element = {
  id: "2.3.2.4", level: 4, parent: E2_3_2,
  pcf_id: 10096,
  verb: { generic: hole("not derived yet"), content: proposed("finalize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PreRegistrationBeforeResultsControl, source: E2_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to revalidate the organization 's capacity for progressing with new product / service projects", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};
