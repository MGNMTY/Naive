// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1, E2_1_1, E2_1_1_1, E2_1_1_2, E2_1_1_4, E2_1_1_6 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, GoalTemplate, InvestmentPortfolio, PerformanceTemplate, PlanTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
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
import { Project } from "../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { ValidationPlan } from "../../../records/types/validation-plan.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { VersionScope } from "../../../records/types/version-scope.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PortfolioAlignmentComputation = owed("portfolio-alignment", "computation", "a computation with no module yet");
const ProductPerformanceComputation = owed("product-performance", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const ConceptSelectionDecision = owed("concept-selection", "decision", "a decision kind with no module yet", "concept selection");
const ContinueChangeOrStopDecision = owed("continue-change-or-stop", "decision", "a decision kind with no module yet", "continue, change or stop");
const AnatomyAnswers = owed("anatomy-answers", "record-type", "the function views name it; its schema is not built");
const AnatomyInput = owed("anatomy-input", "record-type", "the function views name it; its schema is not built");
const PortfolioAlignment = owed("portfolio-alignment", "record-type", "a derived record type with no module yet");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const ProductPerformance = owed("product-performance", "record-type", "a derived record type with no module yet");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const BudgetForTargetsRequest = owed("budget-for-targets", "request", "a request kind with no module yet", "budget for targets");
const OpenProjectRequest = owed("open-project", "request", "a request kind with no module yet", "open project");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BusinessUnitRefinementRequested = owed("business-unit-refinement-requested", "trigger", "a request with no module yet", "Strategy asks to refine a business unit");
const CapabilityProposed = owed("capability-proposed", "trigger", "an event with no module yet", "a new capability is proposed");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const PortfolioReviewDue = owed("portfolio-review-due", "trigger", "a schedule with no module yet", "the portfolio review falls due");

// APQC PCF 8.0, element 10061, name: "Manage product and service portfolio"
// APQC PCF 8.0, element 10061, definition: "Managing a portfolio of product/service offerings to take advantage of shifts in the market expectations, all the while coordinating with the overall business strategy. Revisit the product/service portfolio in light of market opportunities, and overhaul it to capture value created by these opportunities. Identify gaps between current offerings and the market expectations to direct the organization's R&D activity. Create new solutions, and revise or retire existing ones so that the revamped portfolio aligns with Develop a business strategy [10015]. Suggested KPI"
// Ours, printed from the slots below, name: "Manage the portfolio of products and services"
// Ours, printed from the slots below, definition: "Manage the portfolio of products and services, so that money and time go to the products and services that serve the business best, and stop going to the rest. What is in it is stated by the product record. Each is judged by the anatomy answers record, product performance, which activity 2.1.1.1 computes and portfolio alignment, which activity 2.1.1.2 computes. How much each one gets is stated by the budget record and a budget for targets request that activity 2.1.1.4 raises. How the whole is balanced is stated by the anatomy answers record. What leaves it, and why, is stated by the continue, change or stop decision. Who decides is stated by the decision rights record. It starts when the intake of a new business is finished, a new capability is proposed, Strategy asks to refine a business unit or the portfolio review falls due. It reads the product, anatomy input, product capability, bug, goal, strategic initiative, value proposition, business model, market analysis, competitor, stakeholder profile, budget, money summary and product market fit records. It is held to the goal, value proposition, decision rights and venture phase records. The products agent performs it. It writes the product, anatomy input, anatomy answers, product capability and version scope records. It records the concept selection decision. It raises a budget for targets request and a request to open project. It computes product performance and portfolio alignment."
export const e2_1_1: Element = {
  id: "2.1.1", level: 3, parent: E2_1,
  pcf_id: 10061,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Product, words: "products and services" }, {
    members: proposed({ record: Product }, TEMPLATE_DRAFT),
    judged_by: proposed([{ record: AnatomyAnswers }, { computed: ProductPerformanceComputation, from: E2_1_1_1 }, { computed: PortfolioAlignmentComputation, from: E2_1_1_2 }], TEMPLATE_DRAFT),
    share: proposed([{ record: Budget }, { request: BudgetForTargetsRequest, raised_by: E2_1_1_4 }], TEMPLATE_DRAFT),
    balance: proposed({ record: AnatomyAnswers }, TEMPLATE_DRAFT),
    dropped: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to take advantage of shifts in the market expectations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10063, name: "Evaluate performance of existing products/services against market opportunities"
// APQC PCF 8.0, element 10063, definition: "Assessing the capabilities and performance of existing products/services, in light of market opportunities. Examine performance of the existing line of products/services, including measures of profitability, penetration, and value delivered. Identify gaps between existing solutions' portfolio or their performance levels, on the one hand, and the current market demand, available technologies, and/or customer expectations, on the other. Consider opportunities in the present market environment and any relation with the performance. Consider input from professional services providers."
// Ours, printed from the slots below, name: "Judge the performance of the range on sale today"
// Ours, printed from the slots below, definition: "Judge the performance of the range on sale today, so that where the range on sale today falls short is seen while there is still time to act. What was expected is stated by the product record and the market analysis record. What happened is stated by product performance, which activity 2.1.1.1 computes. How far apart the two are is the anatomy answers record. Why they differ is stated by the competitor record and the bug record. What is done about it is stated by the concept selection decision and a request to open project that activity 2.1.1.6 raises. It starts when the intake of a new business is finished, a new capability is proposed, Strategy asks to refine a business unit or the portfolio review falls due. It reads the product, anatomy input, product capability, bug, market analysis, competitor, stakeholder profile, money summary and product market fit records. It is held to the goal, value proposition, decision rights and venture phase records. The products agent performs it. It writes the anatomy answers record. It computes product performance."
export const e2_1_1_1: Element = {
  id: "2.1.1.1", level: 4, parent: E2_1_1,
  pcf_id: 10063,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("judge", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Product, words: "the range on sale today" }, {
    expected: proposed([{ record: Product }, { record: MarketAnalysis }], TEMPLATE_DRAFT),
    happened: proposed({ computed: ProductPerformanceComputation, from: E2_1_1_1 }, TEMPLATE_DRAFT),
    gap: proposed({ record: AnatomyAnswers }, TEMPLATE_DRAFT),
    causes: proposed([{ record: Competitor }, { record: Bug }], TEMPLATE_DRAFT),
    answer: proposed([{ decision: ConceptSelectionDecision }, { request: OpenProjectRequest, raised_by: E2_1_1_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10066, name: "Confirm alignment of product/service concepts with business strategy"
// APQC PCF 8.0, element 10066, definition: "Checking the alignment of product/service portfolio, and its individual offerings, with the organization's overall strategy and planning for the development of new or revised solutions. Conduct reality checks on new product/service concepts prior to committing significant investment to ensure that the revamped solutions' portfolio is in line with the overall business strategy, aligns organizational processes for their development, and creates a plan for assimilating these changes in the organization's offerings. Enlist senior management executives."
// Ours, printed from the slots below, name: "Carry out the assessment of a product idea's fit with the business strategy"
// Ours, printed from the slots below, definition: "Carry out the assessment of a product idea's fit with the business strategy, so that whether a product idea's fit with the business strategy is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record and the product capability record. It is held against the goal record and the value proposition record. The evidence is stated by the anatomy input record, the strategic initiative record and the business model record. What was found is stated by portfolio alignment, which activity 2.1.1.2 computes. Who judges is stated by the decision rights record. What is done about it is stated by the concept selection decision. It starts when the intake of a new business is finished, a new capability is proposed, Strategy asks to refine a business unit or the portfolio review falls due. It reads the product, product capability, goal, strategic initiative, value proposition and business model records. It is held to the goal and value proposition records. The products agent performs it. It writes the anatomy input record. It computes portfolio alignment."
export const e2_1_1_2: Element = {
  id: "2.1.1.2", level: 4, parent: E2_1_1,
  pcf_id: 10066,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ProductCapability, words: "a product idea's fit with the business strategy" }, {
    of: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: ValueProposition }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: AnatomyInput }, { record: StrategicInitiative }, { record: BusinessModel }], TEMPLATE_DRAFT),
    found: proposed({ computed: PortfolioAlignmentComputation, from: E2_1_1_2 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the revamped solutions ' portfolio is in line with the overall business strategy", DEFINITION_CUE, 0.97),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10074, name: "Prioritize and select new product/service concepts"
// APQC PCF 8.0, element 10074, definition: "Selecting from among the potential new/revised solutions and capitalizing on market opportunities so that they meet the cost and quality prerequisites. Create an index of product/service concepts, and arrange them in order of preference. Base prioritization on adherence to Plan and develop cost and quality targets [10073], and choose options that would comprise the revised solution portfolio."
// Ours, printed from the slots below, name: "Make the decision about which product ideas to take up first"
// Ours, printed from the slots below, definition: "Make the decision about which product ideas to take up first, so that the choice about which product ideas to take up first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the concept selection decision. What could be chosen is stated by the product capability record. The options are judged by the goal record and the strategic initiative record. What is known about each option is stated by the anatomy answers record and portfolio alignment, which activity 2.1.1.2 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the product record and the product capability record. It starts when the anatomy answers record is written or the portfolio alignment record is written. It reads the product, product capability, anatomy answers, portfolio alignment, goal and strategic initiative records. It is held to the goal, decision rights and venture phase records. The founder performs it. It writes the product capability and product records. It records the concept selection decision."
export const e2_1_1_3: Element = {
  id: "2.1.1.3", level: 4, parent: E2_1_1,
  pcf_id: 10074,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ProductCapability, words: "which product ideas to take up first" }, {
    question: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: AnatomyAnswers }, { computed: PortfolioAlignmentComputation, from: E2_1_1_2 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10073, name: "Plan and develop cost and quality targets"
// APQC PCF 8.0, element 10073, definition: "Setting prerequisites for the cost of development and quality standards for the new solutions' portfolio and/or its individual offerings. Set targets for the budget and quality standards for the revamped portfolio of solution offerings. Prepare a plan for the outlay required for revising and adding new product/services. Identify intended levels of quality for these, bearing in mind the existing standards of solutions offered by the organization and its competitors. Enlist senior management executives, particularly those responsible for finance and budgeting, product/service design, manufacturing/processing, delivery, and quality control."
// Ours, printed from the slots below, name: "Set each goal for what a product may cost and how good it must be"
// Ours, printed from the slots below, definition: "Set each goal for what a product may cost and how good it must be, so that everyone working on what a product may cost and how good it must be can tell what is meant to become true, and whether it has. What is true once it is met is stated by the product record. The figure that shows it is stated by the product record. The date it is meant for is stated by the version scope record. Who answers for it is stated by nothing, because the product card names nobody who answers for its targets. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the concept selection decision is taken. It reads the product, concept selection, budget, money summary and competitor records. It is held to the decision rights record. The products agent performs it. It writes the product record. It raises a budget for targets request."
export const e2_1_1_4: Element = {
  id: "2.1.1.4", level: 4, parent: E2_1_1,
  pcf_id: 10073,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Product, words: "what a product may cost and how good it must be" }, {
    true_when: proposed({ record: Product }, TEMPLATE_DRAFT),
    measure: proposed({ record: Product }, TEMPLATE_DRAFT),
    due: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    owner: proposed({ none: "the product card names nobody who answers for its targets" }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10075, name: "Specify development timing targets"
// APQC PCF 8.0, element 10075, definition: "Determining the individual and collective timeframe for realizing new/revised solutions. Create a schedule that clearly demarcates the timeframes designated for the development of every new solution and/or revising each of the existing ones. Create a timetable by setting deadlines for each step in overhauling the product/service portfolio."
// Ours, printed from the slots below, name: "Set the schedule for building the chosen products"
// Ours, printed from the slots below, definition: "Set the schedule for building the chosen products, so that everyone and everything building the chosen products needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the version scope record. When each item starts and ends is stated by the version scope record. Who and what each item needs is stated by the team plan record and the budget record. What must come before what is stated by nothing, because no record says which product must be finished before another can start. What gives way when two collide is stated by the version scope record. An item is moved only by the decision rights record. It starts when the product capability record is written or the concept selection decision is taken. It reads the version scope, product capability and concept selection records. It is held to the decision rights record. The products agent performs it. It writes the version scope record."
export const e2_1_1_5: Element = {
  id: "2.1.1.5", level: 4, parent: E2_1_1,
  pcf_id: 10075,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: VersionScope, words: "building the chosen products" }, {
    items: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    times: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    uses: proposed([{ record: TeamPlan }, { record: Budget }], TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which product must be finished before another can start" }, TEMPLATE_DRAFT),
    clash: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: VersionScope, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ConceptSelectionDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10076, name: "Plan for product/service offering modifications"
// APQC PCF 8.0, element 10076, definition: "Developing a programmatic procedure for changing products/services while paying heed to all stakeholders involved and the prerequisites identified. Create a plan for changing the existing portfolio of solution offerings. Develop a systematic program for the design, processing, and delivery of the new product/service concepts. Construct project-flow diagrams. Identify the stakeholders involved and personnel responsible for each stage, as well as the necessary decisions. Earmark the budgetary outlay, and conduct any strategic planning required."
// Ours, printed from the slots below, name: "Write the plan for changing what is on sale"
// Ours, printed from the slots below, definition: "Write the plan for changing what is on sale, so that those who work on changing what is on sale reach one result by a date, and each knows their part. The result it is meant to reach is stated by the concept selection decision. The work that gets there is stated by the product record. Who does each part is stated by the project record. By when each part is done is stated by the project record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by the validation plan record. Whether it is on course is seen from the project record. It is approved only by the decision rights record. It starts when the anatomy answers record is written or the concept selection decision is taken. It reads the product, anatomy answers, concept selection, stakeholder profile and budget records. It is held to the goal, value proposition, decision rights and venture phase records. The products agent performs it. It writes the product record. It raises a request to open project."
export const e2_1_1_6: Element = {
  id: "2.1.1.6", level: 4, parent: E2_1_1,
  pcf_id: 10076,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Product, words: "changing what is on sale" }, {
    result: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Product }, TEMPLATE_DRAFT),
    who: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    progress: proposed({ record: Project }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
