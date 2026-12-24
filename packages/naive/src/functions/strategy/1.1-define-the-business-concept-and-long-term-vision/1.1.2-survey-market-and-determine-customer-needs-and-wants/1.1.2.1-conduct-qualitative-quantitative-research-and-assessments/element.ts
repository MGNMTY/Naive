import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MarketTemplate } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_1_9, E1_1_2 } from "../../../handles.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Icp } from "../../../../../records/types/icp.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { PreRegistration } from "../../../../../records/types/pre-registration.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../../../records/types/validation-plan.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";
import { ValidationSolution } from "../../../../../records/types/validation-solution.record.ts";

// The market is the product's, because the ontology's market is who a product serves. The need is the customer's.
const TheProduct = { of: Product, words: "the product" };

// APQC PCF 8.0, element 10028, name: "Conduct qualitative/quantitative research and assessments"
// APQC PCF 8.0, element 10028, definition: "Investigating key market features and customer characteristics, using qualitative and quantitative measures to capture relevant aspects. Distill key ingredients that allow the organization to Capture customer needs and wants [19946], and Assess customer needs and wants [19947]. Conduct standardized appraisals by defining selection parameters and setting quotas."
// Ours, printed from the slots below, name: "Research the market of the product"
// Ours, printed from the slots below, definition: "Research the market of the product, so that the business can choose whom the product serves, and tell whether there are enough of them to live on. Who is in it is stated by the icp record. How many they are, and what they spend, is stated by the segment record and the market analysis record that activity 1.1.1.9 writes. Which way it moves is stated by the market analysis record. What its customers choose between today is stated by the competitor record and the validation interview record. What shows that it is so is stated by the market study record and the validation interview record. It reads the validation problem, icp and product records. It writes the validation plan, pre registration, validation interview, validation feedback, validation pricing and validation solution records."
export const e1_1_2_1: Element = {
  id: "1.1.2.1", level: 4, parent: E1_1_2,
  pcf_id: 10028,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("research", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MarketTemplate, TheProduct, {
    customers: { record: Icp },
    size: [{ record: Segment }, { record: MarketAnalysis, writer: E1_1_1_9 }],
    movement: { record: MarketAnalysis },
    choices: [{ record: Competitor }, { record: ValidationInterview }],
    evidence: [{ record: MarketStudy }, { record: ValidationInterview }],
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ValidationPlan, type: "stored", place: "inside" },
    { record: PreRegistration, type: "stored", place: "inside" },
    { record: ValidationInterview, type: "stored", place: "inside" },
    { record: ValidationFeedback, type: "stored", place: "inside" },
    { record: ValidationPricing, type: "stored", place: "inside" },
    { record: ValidationSolution, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: Icp, place: "inside" },
    { record: Product, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to capture relevant aspects", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: hole("not derived yet"),
};
