// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5, E7_5_1, E7_5_1_3, E7_5_1_7 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CompensationTemplate, MetricTemplate, PlanTemplate, ProgramTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { BenchmarkComparison } from "../../../records/types/benchmark-comparison.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BudgetVarianceComputation = owed("budget-variance", "computation", "a computation with no module yet");
const EngagementAndRetentionIndicatorsComputation = owed("engagement-and-retention-indicators", "computation", "a computation with no module yet");
const PayComparisonComputation = owed("pay-comparison", "computation", "a computation with no module yet");
const WorkforceProgramsDecision = owed("workforce-programs", "decision", "a decision kind with no module yet", "workforce programs");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const EmployeeSuggestion = owed("employee-suggestion", "record-type", "the function views name it; its schema is not built");
const EmployeeSurveyResponse = owed("employee-survey-response", "record-type", "the function views name it; its schema is not built");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const EngagementAndRetentionIndicators = owed("engagement-and-retention-indicators", "record-type", "a derived record type with no module yet");
const PayComparison = owed("pay-comparison", "record-type", "a derived record type with no module yet");
const PerformanceReview = owed("performance-review", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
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

// APQC PCF 8.0, element 10498, name: "Develop salary/compensation structure and plan"
// APQC PCF 8.0, element 10498, definition: "Creating the framework for the provision of salary/compensation to employees. Break down the salary structure into different components such as fixed pay, variable pay, bonus, and allowances such medical allowance, and rent allowance, etc. Develop, adjust, and maintain a pay structure."
// Ours, printed from the slots below, name: "Set the compensation for each kind of job"
// Ours, printed from the slots below, definition: "Set the compensation for each kind of job, so that people are paid fairly and on time for each kind of job, in a way the business can afford. Who receives it is stated by the compensation plan record. What is given, and how much, is stated by the compensation plan record. What earns it is stated by the role record. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when the pay for a kind of job falls due. It is approved only by the decision rights record. It starts when the decision on total compensation and rewards is taken or a review of pay and rewards falls due. It reads the pay comparison, budget and ownership records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_1: Element = {
  id: "7.5.1.1", level: 4, parent: E7_5_1,
  pcf_id: 10498,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: Role, words: "each kind of job" }, {
    who: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    what: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    for: proposed({ record: Role }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when the pay for a kind of job falls due" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayComparison, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Ownership, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10499, name: "Develop benefits and rewards plan"
// APQC PCF 8.0, element 10499, definition: "Developing a plan for provision of rewards, commission, and benefits to employees. Plan health benefits, retirement benefits, wellness plans, and non- monetary benefits, etc."
// Ours, printed from the slots below, name: "Develop the plan for benefits and rewards on top of pay"
// Ours, printed from the slots below, definition: "Develop the plan for benefits and rewards on top of pay, so that those who work on benefits and rewards on top of pay reach one result by a date, and each knows their part. The result it is meant to reach is stated by the workforce programs decision. The work that gets there is stated by the compensation plan record. Who does each part is stated by nothing, because no record says who does each part of the benefits and rewards plan. By when each part is done is stated by nothing, because no record gives the dates of the benefits and rewards plan. The money and hours it may use are stated by the budget record. What it takes for granted is stated by nothing, because no record says what the benefits and rewards plan takes for granted. Whether it is on course is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is approved only by the decision rights record. It starts when the decision on total compensation and rewards is taken or a review of pay and rewards falls due. It reads the compensation plan, pay comparison and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_2: Element = {
  id: "7.5.1.2", level: 4, parent: E7_5_1,
  pcf_id: 10499,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: CompensationPlan, words: "benefits and rewards on top of pay" }, {
    result: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    who: proposed({ none: "no record says who does each part of the benefits and rewards plan" }, TEMPLATE_DRAFT),
    dates: proposed({ none: "no record gives the dates of the benefits and rewards plan" }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the benefits and rewards plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: PayComparison, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10500, name: "Perform competitive analysis of benefits and rewards"
// APQC PCF 8.0, element 10500, definition: "Analyzing and evaluating the organization's benefits and rewards plan. Compare/Benchmark the benefits and employees plan with other organizations to adhere to industry standard practices."
// Ours, printed from the slots below, name: "Make the assessment of the business's pay and benefits beside those of other employers"
// Ours, printed from the slots below, definition: "Make the assessment of the business's pay and benefits beside those of other employers, so that whether the business's pay and benefits beside those of other employers is good enough is known from evidence, and something is done about it. What is looked at is stated by the compensation plan record. It is held against the benchmark comparison record. The evidence is stated by the benchmark comparison record. What was found is stated by pay comparison, which activity 7.5.1.3 computes. Who judges is stated by the decision rights record. What is done about it is stated by the compensation plan record. It starts when the compensation plan record is written. It reads the compensation plan record. It is held to the decision rights and delegation records. The human capital agent performs it. It computes pay comparison."
export const e7_5_1_3: Element = {
  id: "7.5.1.3", level: 4, parent: E7_5_1,
  pcf_id: 10500,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CompensationPlan, words: "the business's pay and benefits beside those of other employers" }, {
    of: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    evidence: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    found: proposed({ computed: PayComparisonComputation, from: E7_5_1_3 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayComparison, type: "computed", place: "inside", by: PayComparisonComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: CompensationPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10501, name: "Identify compensation requirements based on financial, benefits, and HR policies"
// APQC PCF 8.0, element 10501, definition: "Recognizing the employee requirements for compensation on the basis of the financial, benefits, and HR policies of the organization. Recognize individual compensation requirements regarding the financial policies of the organization. Consider the benefits plan and overall HR policies while selecting compensation requirements."
// Ours, printed from the slots below, name: "Identify each requirement of the pay plan"
// Ours, printed from the slots below, definition: "Identify each requirement of the pay plan, so that whoever makes the pay plan, and whoever checks it, mean the same thing by done. What must hold is stated by the compensation plan record. Where it comes from is stated by the policy record and the money summary record. What must meet it is stated by the compensation plan record. By when it must hold is stated by nothing, because no record says by when the pay plan must meet its requirements. That it holds is shown by budget variance, which activity 9.1.2.5 computes. It is changed or dropped only by the decision rights record. It starts when the decision on total compensation and rewards is taken or a review of pay and rewards falls due. It reads the compensation plan, money summary and policy records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_4: Element = {
  id: "7.5.1.4", level: 4, parent: E7_5_1,
  pcf_id: 10501,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: CompensationPlan, words: "the pay plan" }, {
    must_hold: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Policy }, { record: MoneySummary }], TEMPLATE_DRAFT),
    met_by: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when the pay plan must meet its requirements" }, TEMPLATE_DRAFT),
    check: proposed({ computed: BudgetVarianceComputation }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10502, name: "Administer compensation and rewards to employees"
// APQC PCF 8.0, element 10502, definition: "Managing the provision of compensations and rewards to the employees while maintaining consistency with the compensation and benefits plan. Follow the compensation and benefits plan rigorously in order to avoid any discrepancies."
// Ours, printed from the slots below, name: "Settle the compensation for each person's job"
// Ours, printed from the slots below, definition: "Settle the compensation for each person's job, so that people are paid fairly and on time for each person's job, in a way the business can afford. Who receives it is stated by the employment contract record. What is given, and how much, is stated by the employment contract record. What earns it is stated by the employment contract record. The rule that sets it is stated by the compensation plan record. When it is given is stated by the employment contract record. It is approved only by the decision rights record. It starts when the compensation plan record is written. It reads the compensation plan, people and employment contract records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the employment contract record."
export const e7_5_1_5: Element = {
  id: "7.5.1.5", level: 4, parent: E7_5_1,
  pcf_id: 10502,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: EmploymentContract, words: "each person's job" }, {
    who: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    what: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    for: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EmploymentContract, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: EmploymentContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_5_1 },
    { ref: Delegation, source: E7_5_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10503, name: "Reward and motivate employees"
// APQC PCF 8.0, element 10503, definition: "Rewarding and stimulating the performance efforts of employees. Create methods for motivating employees. Spur extrinsic and intrinsic motivation."
// Ours, printed from the slots below, name: "Give the compensation for work that stands out"
// Ours, printed from the slots below, definition: "Give the compensation for work that stands out, so that people are paid fairly and on time for work that stands out, in a way the business can afford. Who receives it is stated by the people record. What is given, and how much, is stated by the compensation plan record. What earns it is stated by the performance review record. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when good work is recognized. It is approved only by the decision rights record. It starts when the compensation plan record is written. It reads the compensation plan and people records. It is held to the decision rights record. The founder performs it."
export const e7_5_1_6: Element = {
  id: "7.5.1.6", level: 4, parent: E7_5_1,
  pcf_id: 10503,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: People, words: "work that stands out" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    what: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    for: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when good work is recognized" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("recognition is said by a person, and the process's outputs list nothing for it"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10510, name: "Review engagement and retention indicators"
// APQC PCF 8.0, element 10510, definition: "Reassessing the indicators for retention and motivation of employees. Monitor the indicators that signal the levels of motivation and retention. Regularly update and upgrade indicators to avoid depreciation and ensure high efficiency."
// Ours, printed from the slots below, name: "Review each metric of people's will to stay and do good work"
// Ours, printed from the slots below, definition: "Review each metric of people's will to stay and do good work, so that how people's will to stay and do good work is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the employee survey response record, the employee suggestion record and the people record. It is worked out by engagement and retention indicators, which activity 7.5.1.7 computes. The latest reading is engagement and retention indicators, which activity 7.5.1.7 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the decision on total compensation and rewards is taken or a review of pay and rewards falls due. It reads the employee survey response, employee suggestion and people records. It is held to the decision rights and delegation records. The human capital agent performs it. It computes engagement and retention indicators."
export const e7_5_1_7: Element = {
  id: "7.5.1.7", level: 4, parent: E7_5_1,
  pcf_id: 10510,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Metric, words: "people's will to stay and do good work" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: EmployeeSurveyResponse }, { record: EmployeeSuggestion }, { record: People }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EngagementAndRetentionIndicators, type: "computed", place: "inside", by: EngagementAndRetentionIndicatorsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EmployeeSurveyResponse, place: "inside" },
    { record: EmployeeSuggestion, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10511, name: "Review compensation plan"
// APQC PCF 8.0, element 10511, definition: "Analyzing existing compensation plans and making changes necessary to continue to retain employees."
// Ours, printed from the slots below, name: "Make the assessment of the pay plan"
// Ours, printed from the slots below, definition: "Make the assessment of the pay plan, so that whether the pay plan is good enough is known from evidence, and something is done about it. What is looked at is stated by the compensation plan record. It is held against pay comparison, which activity 7.5.1.3 computes and the budget record. The evidence is stated by engagement and retention indicators, which activity 7.5.1.7 computes. What was found is stated by the compensation plan record. Who judges is stated by the decision rights record. What is done about it is stated by the compensation plan record. It starts when the pay comparison record is written or the engagement and retention indicators record is written. It reads the compensation plan, pay comparison, engagement and retention indicators and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_8: Element = {
  id: "7.5.1.8", level: 4, parent: E7_5_1,
  pcf_id: 10511,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CompensationPlan, words: "the pay plan" }, {
    of: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    against: proposed([{ computed: PayComparisonComputation, from: E7_5_1_3 }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    found: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: PayComparison, place: "inside" },
    { record: EngagementAndRetentionIndicators, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to continue to retain employees", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21708, name: "Review benefits and rewards plan"
// APQC PCF 8.0, element 21708, definition: "Evaluating benefits and rewards plans to assess effectiveness, alignment with workforce needs, and consistency with organizational reward and recognition objectives."
// Ours, printed from the slots below, name: "Make the assessment of what the business offers on top of pay"
// Ours, printed from the slots below, definition: "Make the assessment of what the business offers on top of pay, so that whether what the business offers on top of pay is good enough is known from evidence, and something is done about it. What is looked at is stated by the compensation plan record. It is held against pay comparison, which activity 7.5.1.3 computes. The evidence is stated by engagement and retention indicators, which activity 7.5.1.7 computes. What was found is stated by the compensation plan record. Who judges is stated by the decision rights record. What is done about it is stated by the compensation plan record. It starts when the pay comparison record is written or the engagement and retention indicators record is written. It reads the compensation plan, pay comparison and engagement and retention indicators records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_9: Element = {
  id: "7.5.1.9", level: 4, parent: E7_5_1,
  pcf_id: 21708,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CompensationPlan, words: "what the business offers on top of pay" }, {
    of: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    against: proposed({ computed: PayComparisonComputation, from: E7_5_1_3 }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    found: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: PayComparison, place: "inside" },
    { record: EngagementAndRetentionIndicators, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess effectiveness , alignment with workforce needs , and consistency with organizational reward and recognition objectives", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
