// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1, E1_1_2, E1_2_3, E1_2_7, E1_2_8 } from "./handles.ts";
import { E2_1_1, E2_2_2, E2_2_3, E2_3_1 } from "../../products/pcf/handles.ts";
import { E3_1_2, E3_2_1, E3_2_3, E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E8_5_1, E8_7_1 } from "../../it/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, DEFINITION_CUE, PAIRWISE_ARROWS, VIEW_DRAFT, VIEW_AND_PROGRAM, PROGRAM_SLOTS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";
import { Icp } from "../../../records/types/icp.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ResearchSynthesis } from "../../../records/types/research-synthesis.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../records/types/validation-plan.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { ValidationSolution } from "../../../records/types/validation-solution.record.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { fromParent } from "./p1-1.ts";

// The things this process names that have no module of their own yet: each is owed, with its kind and the reason.
const ProductMarketFit = owed("product-market-fit", "record-type", "a derived record type with no module yet; validation-product-market-fit is a master record, kept as written");
const ProductMarketFitBy = owed("product-market-fit", "computation", "a computation with no module yet");
const PreRegisteredFirst = owed("pre-registration-before-results", "control", "a rule the view states, with no module yet", "the rule that a test is pre-registered before its results are read");
const ConsentLimits = owed("consent-limits", "control", "a rule the view states, with no module yet", "the rule that no personal data goes beyond what consent allows");
const ProblemNamed = owed("problem-named", "trigger", "an event with no module yet", "the intake names a problem");
const ExperimentDue = owed("experiment-due", "trigger", "a schedule with no module yet", "a pre-registered experiment falls due");

// APQC PCF 8.0, element 10018, name: "Survey market and determine customer needs and wants"
// APQC PCF 8.0, element 10018, definition: "Examining the market to identify customer required solutions. Assess the relevant market(s) to determine the products/services that are needed or wanted by customers. Carry out quantitative and qualitative analyses to capture and investigate products/services. Employ creative techniques that allow for a closer appreciation of the customer, and design relevant solutions."
export const e1_1_2: Element = {
  id: "1.1.2", level: 3, parent: E1_1,
  pcf_id: 10018,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("survey", NAME_PARSE, null, ["grounded"]) },
  object: hole("its name joins two objects, the market and the needs and wants, and the object slot holds one; the ontology holds no noun for needs or wants, so no template can be keyed to it"),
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
  mechanism: proposed({ role: fromParent.StrategyLead, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ProblemNamed }, { kind: "schedule", ref: ExperimentDue }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify customer required solutions", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: proposed([{"to":E1_2_7,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E1_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 10028, name: "Conduct qualitative/quantitative research and assessments"
// APQC PCF 8.0, element 10028, definition: "Investigating key market features and customer characteristics, using qualitative and quantitative measures to capture relevant aspects. Distill key ingredients that allow the organization to Capture customer needs and wants [19946], and Assess customer needs and wants [19947]. Conduct standardized appraisals by defining selection parameters and setting quotas."
export const e1_1_2_1: Element = {
  id: "1.1.2.1", level: 4, parent: E1_1_2,
  pcf_id: 10028,
  verb: { generic: hole("not derived yet"), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for research or assessment, so no template can be keyed to it"),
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

// APQC PCF 8.0, element 19946, name: "Capture customer needs and wants"
// APQC PCF 8.0, element 19946, definition: "Identifying and collecting customers' wants and needs of a product and/or services from a marketing perspective. Identify which consumer needs are important and whether needs are being met by current products/services."
export const e1_1_2_2: Element = {
  id: "1.1.2.2", level: 4, parent: E1_1_2,
  pcf_id: 19946,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.33), content: proposed("capture", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for needs or wants, so no template can be keyed to it"),
  outputs: proposed([
    { record: ValidationProblem, type: "stored", place: "inside" },
    { record: ValidationInterview, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19947, name: "Assess customer needs and wants"
// APQC PCF 8.0, element 19947, definition: "Creating customer profiles to get a picture of customers and their needs. Identify particular groups of people/organizations that benefit from your product/services and then selling to them."
export const e1_1_2_3: Element = {
  id: "1.1.2.3", level: 4, parent: E1_1_2,
  pcf_id: 19947,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.53), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for needs or wants, so no template can be keyed to it"),
  outputs: proposed([
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: ProductMarketFit, type: "computed", place: "inside", by: ProductMarketFitBy },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: PreRegistration, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to get a picture of customers and their needs", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};
