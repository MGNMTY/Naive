import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BudgetChanged, BusinessCaseDecided, ItAgent, ItValueCriteriaDecision, PortfolioAdjustmentDecision, ResourcesRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";

const TechnologyConceptPromoted = owed("technology-concept-promoted", "trigger", "an event with no module yet", "a technology concept is promoted");

// APQC PCF 8.0, element 20660, name: "Manage IT portfolio strategy"
// APQC PCF 8.0, element 20660, definition: "Strategy for systematic management of IT investments, projects, and activities. Analyze and examine the value of the IT portfolio and allocate resources based on business objectives."
// Ours, printed from the slots below, name: "Manage the portfolio of IT projects"
// Ours, printed from the slots below, definition: "Manage the portfolio of IT projects, so that money and time go to the IT projects that serve the business best, and stop going to the rest. What is in it is stated by the project record. Each is judged by the IT value criteria decision. How much each one gets is stated by the project record and the budget record. How the whole is balanced is stated by the IT value criteria decision. What leaves it, and why, is stated by the portfolio adjustment decision. Who decides is stated by the decision rights record. It starts when a business case is decided, a technology concept is promoted or the budget changes. It reads the goal, budget, spend register, strategic initiative and project records. It is held to the decision rights record. The IT agent performs it. It writes the project and ranking records. It records the IT value criteria decision. It raises a resources request."
export const e8_2_2: Element = {
  id: "8.2.2", level: 3, parent: E8_2,
  pcf_id: 20660,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Project, words: "IT projects" }, {
    members: proposed({ record: Project }, TEMPLATE_DRAFT),
    judged_by: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    share: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    balance: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    dropped: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ItValueCriteriaDecision, type: "stored", place: "inside" },
    { record: ResourcesRequest, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BusinessCaseDecided },
    { kind: "event", ref: TechnologyConceptPromoted },
    { kind: "event", ref: BudgetChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
