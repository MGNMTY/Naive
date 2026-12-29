import { BUSINESS } from "../../../../core/element-id.ts";
import { E9_5_2 } from "../../../finance/handles.ts";
import { E7_1, E7_1_3_1, E7_6_1 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { EmployerBrandRequest, GoalChanged, HrCost, HrCostComputation, HrMeasuresRequest, HrObjectiveRealizationComputation, HrSystemsRequest, HumanCapitalAgent, IntakeFinished, VenturePhaseControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { EmployeeJourney } from "../../../../records/types/employee-journey.record.ts";
import { EmployerPromise } from "../../../../records/types/employer-promise.record.ts";

const TeamPlanRequested = owed("team-plan-requested", "trigger", "a request with no module yet", "Strategy asks for a team plan");

// APQC PCF 8.0, element 20958, name: "Develop human resources strategy"
// APQC PCF 8.0, element 20958, definition: "Creating a long-term plan that strategically aligns human resources with the company's goals. The HR function's focus is to ensure the organization has the necessary talent and capabilities to achieve its objectives, sustain its competitive advantage, and reduce employee turnover."
// Ours, printed from the slots below, name: "Develop the strategy for how the business manages its people"
// Ours, printed from the slots below, definition: "Develop the strategy for how the business manages its people, so that the separate choices about how the business manages its people pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the constraints record and the money summary record. The approach chosen is stated by the team plan record. What it chooses not to do is stated by nothing, because no record says what the business leaves out of how it manages people. Why it should work is stated by the team plan record. Whether it works is seen from hr objective realization, which activity 7.1.3.1 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, a goal changes or Strategy asks for a team plan. It reads the goal, constraints, values, people, money summary and marketing brand records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It writes the team plan, org unit, employee journey, employer promise and employee communication records. It raises a HR measures request, an employer brand request and a HR systems request. It computes hr cost."
export const e7_1_1: Element = {
  id: "7.1.1", level: 3, parent: E7_1,
  pcf_id: 20958,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: TeamPlan, words: "how the business manages its people" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Constraints }, { record: MoneySummary }], TEMPLATE_DRAFT),
    approach: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says what the business leaves out of how it manages people" }, TEMPLATE_DRAFT),
    grounds: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TeamPlan, type: "stored", place: "inside" },
    { record: OrgUnit, type: "stored", place: "inside" },
    { record: HrCost, type: "computed", place: "inside", by: HrCostComputation },
    { record: HrMeasuresRequest, type: "stored", place: "inside" },
    { record: EmployerBrandRequest, type: "stored", place: "inside" },
    { record: HrSystemsRequest, type: "stored", place: "inside" },
    { record: EmployeeJourney, type: "stored", place: "inside" },
    { record: EmployerPromise, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Values, place: "inside" },
    { record: People, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: GoalChanged },
    { kind: "request", ref: TeamPlanRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the organization has the necessary talent", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E7_6_1,"kind":"control"},{"to":E9_5_2,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
