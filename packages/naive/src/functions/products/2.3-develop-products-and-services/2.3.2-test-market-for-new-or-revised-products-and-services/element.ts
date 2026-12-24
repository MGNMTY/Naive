import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4_1, E13_8_10, E13_8_6 } from "../../../capabilities/handles.ts";
import { E8_5_1 } from "../../../it/handles.ts";
import { E3_2_3, E3_2_6, E3_3_6, E3_3_8 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2, E2_1_1, E2_2_3, E2_3, E2_3_1 } from "../../handles.ts";
import { E5_1_2, E5_3_1 } from "../../../service-delivery/handles.ts";
import { ContinueChangeOrStopDecision, PreRegistrationBeforeResultsControl, ProductsAgent, RecordMarketTestRequest, StakeholderProfile } from "../../../shared/owed.ts";
import { E1_3_7 } from "../../../strategy/handles.ts";
import { E4_1_1 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MarketAnalysis } from "../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../records/types/market-study.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../../records/types/validation-plan.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const CapabilityPrototypeWorking = owed("capability-prototype-working", "trigger", "an event with no module yet", "a capability has a working prototype");

// APQC PCF 8.0, element 19996, name: "Test market for new or revised products and services"
// APQC PCF 8.0, element 19996, definition: "Expanding on the marketplace analysis that took place earlier in the product development lifecycle by testing the market against offerings. The results from this in- depth analysis will help the organization finalize product/service characteristics and technical requirements and also identify any needed changes in the manufacturing and delivery processes that support market delivery. To prepare a detailed market study that accounts for any changes in the global environment, the organization may want to conduct a series of interviews, workshops, and focus groups with potential and existing customers."
// Ours, printed from the slots below, name: "Carry out the assessment of the market's answer to a new product"
// Ours, printed from the slots below, definition: "Carry out the assessment of the market's answer to a new product, so that whether the market's answer to a new product is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record. It is held against the validation plan record and the pre registration record. The evidence is stated by the validation feedback record, the validation interview record and the market study record. What was found is stated by the product market fit record. Who judges is stated by the decision rights record. What is done about it is stated by the continue, change or stop decision. It starts when a capability has a working prototype. It reads the product capability, requirement, stakeholder profile, validation problem, validation plan, validation interview, validation feedback, validation pricing, market analysis, competitor, opportunity, product market fit, relationship and market study records. It is held to the pre-registration rule and decision rights records. The products agent performs it. It writes the product capability record. It records the continue, change or stop decision. It raises a request to record market test."
export const e2_3_2: Element = {
  id: "2.3.2", level: 3, parent: E2_3,
  pcf_id: 19996,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ProductCapability, words: "the market's answer to a new product" }, {
    of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    against: proposed([{ record: ValidationPlan }, { record: PreRegistration }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationFeedback }, { record: ValidationInterview }, { record: MarketStudy }], TEMPLATE_DRAFT),
    found: proposed({ record: ProductMarketFit }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("this in- depth analysis will help the organization finalize product / service characteristics", DEFINITION_CUE, 0.93),
  arrows: proposed([{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E13_4_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
