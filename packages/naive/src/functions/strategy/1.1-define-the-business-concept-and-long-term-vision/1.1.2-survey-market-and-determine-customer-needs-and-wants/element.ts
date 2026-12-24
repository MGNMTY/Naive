import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_5_1, E8_7_1 } from "../../../it/handles.ts";
import { E3_1_2, E3_2_1, E3_2_3, E3_3_8 } from "../../../marketing-and-sales/handles.ts";
import { type Element, hole, objectOf, proposed } from "../../../metamodel/element.ts";
import { MarketTemplate, NeedTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_1, E2_2_2, E2_2_3, E2_3_1 } from "../../../products/handles.ts";
import { E5_1_2, E5_3_1 } from "../../../service-delivery/handles.ts";
import { MetNeedMeasure, NeedKind, ProductMarketFitBy } from "../../../shared/owed.ts";
import { fromParent } from "../from-parent.ts";
import { E1_1, E1_1_1_9, E1_1_2_2, E1_1_2_3, E1_2_3, E1_2_7, E1_2_8 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { MarketAnalysis } from "../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../records/types/market-study.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../../records/types/validation-plan.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";
import { ValidationSolution } from "../../../../records/types/validation-solution.record.ts";

// The market is the product's, because the ontology's market is who a product serves. The need is the customer's.
const TheProduct = { of: Product, words: "the product" };
const TheCustomer = { of: Icp, words: "the customer" };
/** The parts of a customer's need that every element here finds in one place. What shows that the need is real differs, so each element says it. */
const NeedParts = {
  who: { record: Icp },
  lack: { record: ValidationProblem, writer: E1_1_2_2 },
  kind: { record: NeedKind },
  weight: { record: ValidationProblem },
  met_today: [{ record: ValidationProblem }, { record: ValidationInterview }],
  met_when: { record: MetNeedMeasure },
};
const ProductMarketFit = owed("product-market-fit", "record-type", "a derived record type with no module yet; validation-product-market-fit is a master record, kept as written");
const PreRegisteredFirst = owed("pre-registration-before-results", "control", "a rule the view states, with no module yet: a test is pre-registered before its results are read", "pre-registration rule");
const ConsentLimits = owed("consent-limits", "control", "a rule the view states, with no module yet: no personal data goes beyond what consent allows", "consent rule");
const ProblemNamed = owed("problem-named", "trigger", "an event with no module yet", "the intake names a problem");
const ExperimentDue = owed("experiment-due", "trigger", "a schedule with no module yet", "a pre-registered experiment falls due");

// APQC PCF 8.0, element 10018, name: "Survey market and determine customer needs and wants"
// APQC PCF 8.0, element 10018, definition: "Examining the market to identify customer required solutions. Assess the relevant market(s) to determine the products/services that are needed or wanted by customers. Carry out quantitative and qualitative analyses to capture and investigate products/services. Employ creative techniques that allow for a closer appreciation of the customer, and design relevant solutions."
// Ours, printed from the slots below, name: "Survey the market of the product"
// Ours, printed from the slots below, definition: "Survey the market of the product, so that the business can choose whom the product serves, and tell whether there are enough of them to live on. Who is in it is stated by the icp record. How many they are, and what they spend, is stated by the segment record and the market analysis record that activity 1.1.1.9 writes. Which way it moves is stated by the market analysis record. What its customers choose between today is stated by the competitor record. What shows that it is so is stated by the market study record and the research synthesis record that activity 1.1.2.3 writes. Its other object is each need of the customer, so that the business can tell which needs of the customer are worth meeting, and when one has been met. Who has it is stated by the icp record. What is lacking is stated by the validation problem record that activity 1.1.2.2 writes. Whether it is needed or wanted is stated by the need kind record. How often it is felt, and what it costs, is stated by the validation problem record. How it is met today is stated by the validation problem record and the validation interview record. That it is real is shown by the validation interview record and the research synthesis record that activity 1.1.2.3 writes. What would count as met is stated by the met need measure record. It starts when the intake names a problem or a pre-registered experiment falls due. It reads the stakeholder profile, icp and product records. It is held to the pre-registration rule and consent rule records. The strategy agent performs it. It writes the validation problem, validation plan, pre registration, validation interview, validation feedback, validation pricing, validation solution and research synthesis records. It computes product market fit."
export const e1_1_2: Element = {
  id: "1.1.2", level: 3, parent: E1_1,
  pcf_id: 10018,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("survey", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MarketTemplate, TheProduct, {
    customers: { record: Icp },
    size: [{ record: Segment }, { record: MarketAnalysis, writer: E1_1_1_9 }],
    movement: { record: MarketAnalysis },
    choices: { record: Competitor },
    evidence: [{ record: MarketStudy }, { record: ResearchSynthesis, writer: E1_1_2_3 }],
  }), TEMPLATE_DRAFT),
  also: proposed([objectOf(NeedTemplate, TheCustomer, {
    ...NeedParts,
    evidence: [{ record: ValidationInterview }, { record: ResearchSynthesis, writer: E1_1_2_3 }],
  })], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ValidationProblem, type: "stored", place: "inside" },
    { record: ValidationPlan, type: "stored", place: "inside" },
    { record: PreRegistration, type: "stored", place: "inside" },
    { record: ValidationInterview, type: "stored", place: "inside" },
    { record: ValidationFeedback, type: "stored", place: "inside" },
    { record: ValidationPricing, type: "stored", place: "inside" },
    { record: ValidationSolution, type: "stored", place: "inside" },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: ProductMarketFit, type: "computed", place: "inside", by: ProductMarketFitBy },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: fromParent.StakeholderProfile, place: "inside" },
    { record: Icp, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_AND_PROGRAM),
  controls: proposed([{ ref: PreRegisteredFirst, source: BUSINESS }, { ref: ConsentLimits, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: fromParent.StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ProblemNamed }, { kind: "schedule", ref: ExperimentDue }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify customer required solutions", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: proposed([{"to":E1_2_7,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E1_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
