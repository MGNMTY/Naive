import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2, E2_1, E2_1_1_1, E2_1_1_2, E2_1_1_4 } from "../../handles.ts";
import { BudgetForTargetsRequest, ConceptSelectionDecision, ContinueChangeOrStopDecision, IntakeFinished, OpenProjectRequest, PortfolioAlignment, PortfolioAlignmentComputation, PortfolioReviewDue, ProductPerformance, ProductPerformanceComputation, ProductsAgent, StakeholderProfile, VenturePhaseControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AnatomyAnswers } from "../../../../records/types/anatomy-answers.record.ts";
import { AnatomyInput } from "../../../../records/types/anatomy-input.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { BusinessModel } from "../../../../records/types/business-model.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MarketAnalysis } from "../../../../records/types/market-analysis.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { ValueProposition } from "../../../../records/types/value-proposition.record.ts";
import { VersionScope } from "../../../../records/types/version-scope.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const CapabilityProposed = owed("capability-proposed", "trigger", "an event with no module yet", "a new capability is proposed");
const BusinessUnitRefinementRequested = owed("business-unit-refinement-requested", "trigger", "a request with no module yet", "Strategy asks to refine a business unit");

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
