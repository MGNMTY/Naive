import { BUSINESS } from "../../../../core/element-id.ts";
import { E7_5, E7_5_1_7 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { EmployeeSurveyResponse, EngagementAndRetentionIndicators, EngagementAndRetentionIndicatorsComputation, HumanCapitalAgent, PayComparison, PayComparisonComputation, WorkforceProgramsDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { CompensationPlan } from "../../../../records/types/compensation-plan.record.ts";
import { EmployeeSuggestion } from "../../../../records/types/employee-suggestion.record.ts";
import { EmploymentContract } from "../../../../records/types/employment-contract.record.ts";

const RewardsDecided = owed("rewards-decided", "trigger", "an event with no module yet", "the decision on total compensation and rewards is taken");
const RewardsReviewDue = owed("rewards-review-due", "trigger", "a schedule with no module yet", "a review of pay and rewards falls due");

// APQC PCF 8.0, element 21438, name: "Develop and manage reward, recognition, and motivation programs"
// APQC PCF 8.0, element 21438, definition: "Developing a salary/compensation structure and plan; developing a benefits and reward plan; develop commission plan; performing competitive analyses of benefits and rewards; identifying compensation requirements based on compensation, benefits, and HR policies; administering compensation, commission, and rewards to employees; and rewarding and motivating employees."
// Ours, printed from the slots below, name: "Develop and manage the program for pay, rewards and recognition"
// Ours, printed from the slots below, definition: "Develop and manage the program for pay, rewards and recognition, so that the separate work on pay, rewards and recognition adds up to one lasting benefit. The benefit it serves is stated by the workforce programs decision. The work it holds together is stated by the compensation plan record. Who takes part is stated by the people record. The rules it runs by are stated by the compensation plan record and the policy record. The money it may use is stated by the budget record. Whether the benefit comes is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is changed or ended only by the decision rights record. It starts when the decision on total compensation and rewards is taken or a review of pay and rewards falls due. It reads the people, budget, money summary, ownership, employee survey response, employee suggestion and policy records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the compensation plan and employment contract records. It computes pay comparison and engagement and retention indicators."
export const e7_5_1: Element = {
  id: "7.5.1", level: 3, parent: E7_5,
  pcf_id: 21438,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("develop and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: CompensationPlan, words: "pay, rewards and recognition" }, {
    benefit: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed([{ record: CompensationPlan }, { record: Policy }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CompensationPlan, type: "stored", place: "inside" },
    { record: EmploymentContract, type: "stored", place: "inside" },
    { record: PayComparison, type: "computed", place: "inside", by: PayComparisonComputation },
    { record: EngagementAndRetentionIndicators, type: "computed", place: "inside", by: EngagementAndRetentionIndicatorsComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: EmployeeSurveyResponse, place: "inside" },
    { record: EmployeeSuggestion, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RewardsDecided },
    { kind: "schedule", ref: RewardsReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
