// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1_1, E2_2_3, E2_3, E2_3_1, E2_3_2 } from "./handles.ts";
import { E13_4_1, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E8_5_1 } from "../../it/pcf/handles.ts";
import { E3_2_3, E3_2_6, E3_3_6, E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { E4_1_1 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, FeedbackTemplate, MarketTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../records/types/market-study.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../records/types/validation-plan.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { VersionScope } from "../../../records/types/version-scope.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PreRegistrationBeforeResultsControl = owed("pre-registration-before-results", "control", "a rule the function views name, with no module yet", "pre-registration rule");
const ContinueChangeOrStopDecision = owed("continue-change-or-stop", "decision", "a decision kind with no module yet", "continue, change or stop");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const RecordMarketTestRequest = owed("record-market-test", "request", "a request kind with no module yet", "record market test");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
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

// APQC PCF 8.0, element 10093, name: "Prepare detailed market study"
// APQC PCF 8.0, element 10093, definition: "Composing a detailed study of the market ecosystem in light of new products/services. Conduct a detailed analysis of the targeted market(s) in order to Introduce new products/services [10077]. Examine the competition, market size and growth rate, market trends, customer segments and their characteristics, market influencers, distribution channels, and profitability. Enlist in-house marketing and/or solutioning teams, or outsource to specialized professional services agencies."
// Ours, printed from the slots below, name: "Study the market of a new product"
// Ours, printed from the slots below, definition: "Study the market of a new product, so that the business can choose whom a new product serves, and tell whether there are enough of them to live on. Who is in it is stated by the stakeholder profile record and the market analysis record. How many they are, and what they spend, is stated by the market analysis record. Which way it moves is stated by the market analysis record and the market study record. What its customers choose between today is stated by the competitor record. What shows that it is so is stated by the market study record. It starts when a capability has a working prototype. It reads the product capability, market analysis, market study, competitor, validation pricing, stakeholder profile, validation problem and opportunity records. It is held to the pre-registration rule and decision rights records. The products agent performs it. It records the continue, change or stop decision."
export const e2_3_2_1: Element = {
  id: "2.3.2.1", level: 4, parent: E2_3_2,
  pcf_id: 10093,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("study", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MarketTemplate, { of: ProductCapability, words: "a new product" }, {
    customers: proposed([{ record: StakeholderProfile }, { record: MarketAnalysis }], TEMPLATE_DRAFT),
    size: proposed({ record: MarketAnalysis }, TEMPLATE_DRAFT),
    movement: proposed([{ record: MarketAnalysis }, { record: MarketStudy }], TEMPLATE_DRAFT),
    choices: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10094, name: "Conduct customer tests and interviews"
// APQC PCF 8.0, element 10094, definition: "Conducting both qualitative and quantitative studies to determine the fit between the newly developed products/services and the customers. Conduct external tests of the new product/service, and then refine them to maximize the customer uptake. Gather feedback from prospective customers and targeted populations by conducting surveys, focus groups, interviews, and detailed studies. Enlist professional services such as public relations or market research organizations."
// Ours, printed from the slots below, name: "Gather the feedback on a new product that customers try out"
// Ours, printed from the slots below, definition: "Gather the feedback on a new product that customers try out, so that what people think of a new product that customers try out changes what the business does next. Who gave it is stated by the validation feedback record and the validation interview record. What it is about is stated by the product capability record. What they said is stated by the validation feedback record and the validation interview record. What it adds up to is stated by the product market fit record. What was done with it is stated by the continue, change or stop decision. It starts when a capability has a working prototype. It reads the product capability, stakeholder profile, validation problem, validation plan and relationship records. It is held to the pre-registration rule record. The products agent performs it. It raises a request to record market test."
export const e2_3_2_2: Element = {
  id: "2.3.2.2", level: 4, parent: E2_3_2,
  pcf_id: 10094,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.57), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: ProductCapability, words: "a new product that customers try out" }, {
    from: proposed([{ record: ValidationFeedback }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    about: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    says: proposed([{ record: ValidationFeedback }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    means: proposed({ record: ProductMarketFit }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine the fit between the newly developed products / services and the customers", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10095, name: "Finalize product/service characteristics and business cases"
// APQC PCF 8.0, element 10095, definition: "Finalizing the characteristics of new products/services by appropriately weighing feedback from prospective customers against a cost-benefit analysis in order to produce a profitable business proposition. Refine the attributes of the newly developed products/services, in light of the feedback and insights collected during Conduct customer tests and interviews [10094]. Revisit the high-level business case to justify the resources assigned to the product/service project against the anticipated benefits."
// Ours, printed from the slots below, name: "Make the decision about what a tested product will be and whether to go on with it"
// Ours, printed from the slots below, definition: "Make the decision about what a tested product will be and whether to go on with it, so that the choice about what a tested product will be and whether to go on with it is made once, by the one who may make it, for reasons that can be read later. The question is stated by the continue, change or stop decision. What could be chosen is stated by the continue, change or stop decision. The options are judged by the pre registration record and the goal record. What is known about each option is stated by the validation feedback record, the validation pricing record and the product market fit record. Who may decide is stated by the decision rights record. What follows from it is stated by the product capability record. It starts when a capability has a working prototype. It reads the product capability, validation interview, validation feedback, validation pricing, market study and product market fit records. It is held to the pre-registration rule and decision rights records. The products agent performs it. It writes the product capability record. It records the continue, change or stop decision."
export const e2_3_2_3: Element = {
  id: "2.3.2.3", level: 4, parent: E2_3_2,
  pcf_id: 10095,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.53), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ProductCapability, words: "what a tested product will be and whether to go on with it" }, {
    question: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: PreRegistration }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationFeedback }, { record: ValidationPricing }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to justify the resources assigned to the product / service project against the anticipated benefits", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10096, name: "Finalize technical requirements"
// APQC PCF 8.0, element 10096, definition: "Reassessing the technical requirements in light of the final product/service attributes. Revisit the technical assessment to revalidate the organization's capacity for progressing with new product/service projects, in light of the revised product/service characteristics."
// Ours, printed from the slots below, name: "Finalize each requirement of a product that has been through its customer tests"
// Ours, printed from the slots below, definition: "Finalize each requirement of a product that has been through its customer tests, so that whoever makes a product that has been through its customer tests, and whoever checks it, mean the same thing by done. What must hold is stated by the product capability record and the requirement record. Where it comes from is stated by the validation feedback record and the requirement record. What must meet it is stated by the product capability record. By when it must hold is stated by the version scope record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability has a working prototype. It reads the product capability, requirement and validation feedback records. It is held to the pre-registration rule record. The products agent performs it. It writes the product capability record."
export const e2_3_2_4: Element = {
  id: "2.3.2.4", level: 4, parent: E2_3_2,
  pcf_id: 10096,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("finalize", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that has been through its customer tests" }, {
    must_hold: proposed([{ record: ProductCapability }, { record: Requirement }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ValidationFeedback }, { record: Requirement }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PreRegistrationBeforeResultsControl, source: E2_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to revalidate the organization 's capacity for progressing with new product / service projects", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
