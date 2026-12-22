// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1, E2_1_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PortfolioAlignmentComputation, ProductPerformanceComputation } from "../../metamodel/owed-computations.ts";
import { VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { ConceptSelectionDecision } from "../../metamodel/owed-decisions.ts";
import { AnatomyAnswers, AnatomyInput, PortfolioAlignment, ProductMarketFit, ProductPerformance, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { BudgetForTargetsRequest, OpenProjectRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ProductsAgent } from "../../metamodel/owed-roles.ts";
import { BusinessUnitRefinementRequested, CapabilityProposed, IntakeFinished, PortfolioReviewDue } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { VersionScope } from "../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 10061, name: "Manage product and service portfolio"
// APQC PCF 8.0, element 10061, definition: "Managing a portfolio of product/service offerings to take advantage of shifts in the market expectations, all the while coordinating with the overall business strategy. Revisit the product/service portfolio in light of market opportunities, and overhaul it to capture value created by these opportunities. Identify gaps between current offerings and the market expectations to direct the organization's R&D activity. Create new solutions, and revise or retire existing ones so that the revamped portfolio aligns with Develop a business strategy [10015]. Suggested KPI"
export const e2_1_1: Element = {
  id: "2.1.1", level: 3, parent: E2_1,
  pcf_id: 10061,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Product, type: "stored", place: "inside" },
    { record: AnatomyInput, type: "stored", place: "inside" },
    { record: AnatomyAnswers, type: "stored", place: "inside" },
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: VersionScope, type: "stored", place: "inside" },
    { record: ProductPerformance, type: "computed", place: "inside", by: ProductPerformanceComputation },
    { record: PortfolioAlignment, type: "computed", place: "inside", by: PortfolioAlignmentComputation },
    { record: ConceptSelectionDecision, type: "stored", place: "inside" },
    { record: BudgetForTargetsRequest, type: "stored", place: "inside" },
    { record: OpenProjectRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: AnatomyInput, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: ValueProposition, place: "inside" },
    { record: BusinessModel, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Goal, source: E2 },
    { ref: ValueProposition, source: E2 },
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: CapabilityProposed },
    { kind: "request", ref: BusinessUnitRefinementRequested },
    { kind: "schedule", ref: PortfolioReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to take advantage of shifts in the market expectations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10063, name: "Evaluate performance of existing products/services against market opportunities"
// APQC PCF 8.0, element 10063, definition: "Assessing the capabilities and performance of existing products/services, in light of market opportunities. Examine performance of the existing line of products/services, including measures of profitability, penetration, and value delivered. Identify gaps between existing solutions' portfolio or their performance levels, on the one hand, and the current market demand, available technologies, and/or customer expectations, on the other. Consider opportunities in the present market environment and any relation with the performance. Consider input from professional services providers."
export const e2_1_1_1: Element = {
  id: "2.1.1.1", level: 4, parent: E2_1_1,
  pcf_id: 10063,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: AnatomyAnswers, type: "stored", place: "inside" },
    { record: ProductPerformance, type: "computed", place: "inside", by: ProductPerformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: AnatomyInput, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10066, name: "Confirm alignment of product/service concepts with business strategy"
// APQC PCF 8.0, element 10066, definition: "Checking the alignment of product/service portfolio, and its individual offerings, with the organization's overall strategy and planning for the development of new or revised solutions. Conduct reality checks on new product/service concepts prior to committing significant investment to ensure that the revamped solutions' portfolio is in line with the overall business strategy, aligns organizational processes for their development, and creates a plan for assimilating these changes in the organization's offerings. Enlist senior management executives."
export const e2_1_1_2: Element = {
  id: "2.1.1.2", level: 4, parent: E2_1_1,
  pcf_id: 10066,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: AnatomyInput, type: "stored", place: "inside" },
    { record: PortfolioAlignment, type: "computed", place: "inside", by: PortfolioAlignmentComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: ValueProposition, place: "inside" },
    { record: BusinessModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Goal, source: E2_1_1 },
    { ref: ValueProposition, source: E2_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that the revamped solutions ' portfolio is in line with the overall business strategy", DEFINITION_CUE, 0.97),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10074, name: "Prioritize and select new product/service concepts"
// APQC PCF 8.0, element 10074, definition: "Selecting from among the potential new/revised solutions and capitalizing on market opportunities so that they meet the cost and quality prerequisites. Create an index of product/service concepts, and arrange them in order of preference. Base prioritization on adherence to Plan and develop cost and quality targets [10073], and choose options that would comprise the revised solution portfolio."
export const e2_1_1_3: Element = {
  id: "2.1.1.3", level: 4, parent: E2_1_1,
  pcf_id: 10074,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prioritize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: Product, type: "stored", place: "inside" },
    { record: ConceptSelectionDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: AnatomyAnswers, place: "inside" },
    { record: PortfolioAlignment, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Goal, source: E2_1_1 },
    { ref: DecisionRights, source: E2_1_1 },
    { ref: VenturePhaseControl, source: E2_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10073, name: "Plan and develop cost and quality targets"
// APQC PCF 8.0, element 10073, definition: "Setting prerequisites for the cost of development and quality standards for the new solutions' portfolio and/or its individual offerings. Set targets for the budget and quality standards for the revamped portfolio of solution offerings. Prepare a plan for the outlay required for revising and adding new product/services. Identify intended levels of quality for these, bearing in mind the existing standards of solutions offered by the organization and its competitors. Enlist senior management executives, particularly those responsible for finance and budgeting, product/service design, manufacturing/processing, delivery, and quality control."
export const e2_1_1_4: Element = {
  id: "2.1.1.4", level: 4, parent: E2_1_1,
  pcf_id: 10073,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Product, type: "stored", place: "inside" },
    { record: BudgetForTargetsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ConceptSelectionDecision, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10075, name: "Specify development timing targets"
// APQC PCF 8.0, element 10075, definition: "Determining the individual and collective timeframe for realizing new/revised solutions. Create a schedule that clearly demarcates the timeframes designated for the development of every new solution and/or revising each of the existing ones. Create a timetable by setting deadlines for each step in overhauling the product/service portfolio."
export const e2_1_1_5: Element = {
  id: "2.1.1.5", level: 4, parent: E2_1_1,
  pcf_id: 10075,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("specify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: VersionScope, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ConceptSelectionDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10076, name: "Plan for product/service offering modifications"
// APQC PCF 8.0, element 10076, definition: "Developing a programmatic procedure for changing products/services while paying heed to all stakeholders involved and the prerequisites identified. Create a plan for changing the existing portfolio of solution offerings. Develop a systematic program for the design, processing, and delivery of the new product/service concepts. Construct project-flow diagrams. Identify the stakeholders involved and personnel responsible for each stage, as well as the necessary decisions. Earmark the budgetary outlay, and conduct any strategic planning required."
export const e2_1_1_6: Element = {
  id: "2.1.1.6", level: 4, parent: E2_1_1,
  pcf_id: 10076,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Product, type: "stored", place: "inside" },
    { record: OpenProjectRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: AnatomyAnswers, place: "inside" },
    { record: ConceptSelectionDecision, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
