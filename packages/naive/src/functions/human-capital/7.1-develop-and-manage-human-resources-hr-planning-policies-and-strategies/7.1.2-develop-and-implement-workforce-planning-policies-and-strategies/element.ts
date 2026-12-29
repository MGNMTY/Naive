import { BUSINESS } from "../../../../core/element-id.ts";
import { E9_5_2 } from "../../../finance/handles.ts";
import { E7_1, E7_1_1_5, E7_1_2_11, E7_1_3_1, E7_4_4, E7_5_1_7, E7_5_2, E7_6_1, E7_6_2, E7_7_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate, PolicyTemplate, StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { EngagementAndRetentionIndicatorsComputation, HrCostComputation, HrObjectiveRealizationComputation, HumanCapitalAgent, PlanCostInBudgetRequest, PolicyPracticeGaps, PolicyPracticeGapsComputation, WorkforceProgramsDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { InternalTerms } from "../../../../records/types/internal-terms.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { PeopleProgram } from "../../../../records/types/people-program.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Role } from "../../../../records/types/role.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Team } from "../../../../records/types/team.record.ts";
import { InclusionPlan } from "../../../../records/types/inclusion-plan.record.ts";
import { JobFamily } from "../../../../records/types/job-family.record.ts";
import { JobRequisition } from "../../../../records/types/job-requisition.record.ts";

const TeamPlanAccepted = owed("team-plan-accepted", "trigger", "an event with no module yet", "the team plan is accepted");
const OrganizationalDesignDecided = owed("organizational-design-decided", "trigger", "an event with no module yet", "Strategy decides an organizational design");

// APQC PCF 8.0, element 17045, name: "Develop and implement workforce planning, policies, and strategies"
// APQC PCF 8.0, element 17045, definition: "Creating and executing strategies and policies for smooth administration of workforce. Determine and gather skill requirements. Plan the requirements for employee resourcing per unit. Create compensation, succession, HR program, and employee diversity plans. Develop and administer policies for HR. Develop benefits for employees. Create models for work force strategies."
// Ours, printed from the slots below, name: "Develop and carry out the plan for staffing the business and supporting its people"
// Ours, printed from the slots below, definition: "Develop and carry out the plan for staffing the business and supporting its people, so that those who work on staffing the business and supporting its people reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the team plan record and the workforce programs decision. Who does each part is stated by the team plan record. By when each part is done is stated by the team plan record. The money and hours it may use are stated by the budget record and hr cost, which activity 7.1.1.5 computes. What it takes for granted is stated by nothing, because no record says what the staffing plan takes for granted. Whether it is on course is seen from hr objective realization, which activity 7.1.3.1 computes. It is approved only by the decision rights record. Its other object is the policy on how people are hired, paid and supported, so that every case of how people are hired, paid and supported is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from policy practice gaps, which activity 7.1.2.11 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the strategy for attracting, rewarding and developing people, so that the separate choices about attracting, rewarding and developing people pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and the constraints record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is settled, and changed, only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal, constraints, people, budget, money summary, policy and job requisition records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan, org unit, team, role, policy, inclusion plan, job family, job requisition and people program records. It records the workforce programs decision. It raises a request to plan cost in budget. It computes policy practice gaps."
export const e7_1_2: Element = {
  id: "7.1.2", level: 3, parent: E7_1,
  pcf_id: 17045,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop and carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "staffing the business and supporting its people" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed([{ record: TeamPlan }, { decision: WorkforceProgramsDecision }], TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { computed: HrCostComputation, from: E7_1_1_5 }], TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the staffing plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PolicyTemplate, { of: Policy, words: "how people are hired, paid and supported" }, {
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
      limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
      exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
      breach: proposed({ computed: PolicyPracticeGapsComputation, from: E7_1_2_11 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      review: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
    objectOf(StrategyTemplate, { of: WorkforceProgramsDecision, words: "attracting, rewarding and developing people" }, {
      end: proposed({ record: Goal }, TEMPLATE_DRAFT),
      obstacle: proposed([{ record: Budget }, { record: Constraints }], TEMPLATE_DRAFT),
      approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
      gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
      grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
      progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TeamPlan, type: "stored", place: "inside" },
    { record: OrgUnit, type: "stored", place: "inside" },
    { record: Team, type: "stored", place: "inside" },
    { record: Role, type: "stored", place: "inside" },
    { record: WorkforceProgramsDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: PolicyPracticeGaps, type: "computed", place: "inside", by: PolicyPracticeGapsComputation },
    { record: PlanCostInBudgetRequest, type: "stored", place: "inside" },
    { record: InclusionPlan, type: "stored", place: "inside" },
    { record: JobFamily, type: "stored", place: "inside" },
    { record: JobRequisition, type: "stored", place: "inside" },
    { record: PeopleProgram, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Policy, place: "inside" },
    { record: JobRequisition, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
    { ref: InternalTerms, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TeamPlanAccepted },
    { kind: "event", ref: OrganizationalDesignDecided },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_6_1,"kind":"control"},{"to":E7_4_4,"kind":"control"},{"to":E7_6_2,"kind":"control"},{"to":E7_7_2,"kind":"control"},{"to":E9_5_2,"kind":"control"},{"to":E7_5_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
