// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7, E7_1_1_5, E7_1_2_11, E7_1_3_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { PlanTemplate, PolicyTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const HrCostComputation = owed("hr-cost", "computation", "a computation with no module yet");
const HrObjectiveRealizationComputation = owed("hr-objective-realization", "computation", "a computation with no module yet");
const PolicyPracticeGapsComputation = owed("policy-practice-gaps", "computation", "a computation with no module yet");
const WorkforceProgramsDecision = owed("workforce-programs", "decision", "a decision kind with no module yet", "workforce programs");

// APQC PCF 8.0, element 17043, name: "Develop and manage human resources (HR) planning, policies, and strategies"
// APQC PCF 8.0, element 17043, definition: "Creating strategies for the HR function. Create and implement strategies for managing the work force. Supervise and enhance the strategies, plans, and policies supporting the HR function. Developing models for managing competency levels of the HR of the organization. Suggested KPIs"
// Ours, printed from the slots below, name: "Develop and manage the strategy for who works for the business and how they are managed"
// Ours, printed from the slots below, definition: "Develop and manage the strategy for who works for the business and how they are managed, so that the separate choices about who works for the business and how they are managed pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the constraints record and the money summary record. The approach chosen is stated by the team plan record and the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the team plan record. Whether it works is seen from hr objective realization, which activity 7.1.3.1 computes. It is settled, and changed, only by the decision rights record. Its other object is the policy on hiring, paying and treating people, so that every case of hiring, paying and treating people is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from policy practice gaps, which activity 7.1.2.11 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the plan for having the right people in place, so that those who work on having the right people in place reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the team plan record. Who does each part is stated by the team plan record. By when each part is done is stated by the team plan record. The money and hours it may use are stated by hr cost, which activity 7.1.1.5 computes and the budget record. What it takes for granted is stated by nothing, because no record says what the plan for people takes for granted. Whether it is on course is seen from hr objective realization, which activity 7.1.3.1 computes. It is approved only by the decision rights record. It starts when Strategy asks for a team plan, the team plan is accepted, Strategy decides an organizational design, the quarterly team review falls due, a goal changes, the team plan changes, a process changes or the intake of a new business is finished. It reads the values, marketing brand, constraints, budget, job requisition, activity summary, money summary, process, goal, training record and people records. It is held to the venture phase, delegation, internal terms and decision rights records. The human capital agent performs it. It writes the org unit, team, role, policy, team plan, skill and validation team records. It records the workforce programs decision. It raises a HR measures request, an employer brand request, a HR systems request, a request to plan cost in budget and a request to send HR update. It computes hr cost, policy practice gaps and hr objective realization."
export const e7_1: Element = {
  id: "7.1", level: 2, parent: E7,
  pcf_id: 17043,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("develop and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: TeamPlan, words: "who works for the business and how they are managed" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Constraints }, { record: MoneySummary }], TEMPLATE_DRAFT),
    approach: proposed([{ record: TeamPlan }, { decision: WorkforceProgramsDecision }], TEMPLATE_DRAFT),
    gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PolicyTemplate, { of: Policy, words: "hiring, paying and treating people" }, {
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
      limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
      exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
      breach: proposed({ computed: PolicyPracticeGapsComputation, from: E7_1_2_11 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      review: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
    objectOf(PlanTemplate, { of: TeamPlan, words: "having the right people in place" }, {
      result: proposed({ record: Goal }, TEMPLATE_DRAFT),
      work: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      dates: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      cost: proposed([{ computed: HrCostComputation, from: E7_1_1_5 }, { record: Budget }], TEMPLATE_DRAFT),
      assumptions: proposed({ none: "no record says what the plan for people takes for granted" }, TEMPLATE_DRAFT),
      progress: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
