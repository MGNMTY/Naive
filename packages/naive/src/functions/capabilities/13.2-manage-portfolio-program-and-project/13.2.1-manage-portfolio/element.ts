import { BUSINESS } from "../../../../core/element-id.ts";
import { E13, E13_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, LongTermStrategy, PortfolioGovernanceDecision, PortfolioReviewDue, PortfolioStrategyDecision, PortfolioViewDocument, ProjectProposed } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";

const InitiativeStartRequested = owed("initiative-start-requested", "trigger", "a request with no module yet", "Strategy selects a strategic initiative and asks to start it");

// APQC PCF 8.0, element 16401, name: "Manage portfolio"
// APQC PCF 8.0, element 16401, definition: "Managing the business portfolio of the organization, including investments, holdings, products, businesses, and brands. Establish a portfolio strategy. Define portfolio governance. Monitor and control the portfolio."
// Ours, printed from the slots below, name: "Manage the portfolio of projects competing for the same money"
// Ours, printed from the slots below, definition: "Manage the portfolio of projects competing for the same money, so that money and time go to the projects competing for the same money that serve the business best, and stop going to the rest. What is in it is stated by the project record and the portfolio view record. Each is judged by the portfolio strategy decision, the goal record and the strategic initiative record. How much each one gets is stated by the project record and the budget record. How the whole is balanced is stated by the portfolio strategy decision. What leaves it, and why, is stated by the project record and the portfolio governance decision. Who decides is stated by the decision rights record and the portfolio governance decision. It starts when Strategy selects a strategic initiative and asks to start it, a project is proposed or the portfolio review falls due. It reads the project, strategic initiative, goal, budget and money summary records. It is held to the decision rights and long term strategy records. The capabilities agent performs it. It writes the project, performance assessment, metric, request and process records. It records the portfolio strategy and portfolio governance decisions. It compiles portfolio view."
export const e13_2_1: Element = {
  id: "13.2.1", level: 3, parent: E13_2,
  pcf_id: 16401,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Project, words: "projects competing for the same money" }, {
    members: proposed([{ record: Project }, { record: PortfolioViewDocument }], TEMPLATE_DRAFT),
    judged_by: proposed([{ decision: PortfolioStrategyDecision }, { record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    share: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    balance: proposed({ decision: PortfolioStrategyDecision }, TEMPLATE_DRAFT),
    dropped: proposed([{ record: Project }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
    settled_by: proposed([{ record: DecisionRights }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: PortfolioStrategyDecision, type: "stored", place: "inside" },
    { record: PortfolioGovernanceDecision, type: "stored", place: "inside" },
    { record: PortfolioViewDocument, type: "compiled", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: LongTermStrategy, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: InitiativeStartRequested },
    { kind: "event", ref: ProjectProposed },
    { kind: "schedule", ref: PortfolioReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
