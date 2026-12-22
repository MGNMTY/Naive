// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_2, E10_2_1, E10_2_1_2, E10_2_1_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, PerformanceTemplate, PlanTemplate, ProgramTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapitalProgramVarianceComputation = owed("capital-program-variance", "computation", "a computation with no module yet");
const CapitalProjectDecision = owed("capital-project", "decision", "a decision kind with no module yet", "capital project");
const FinancingDecision = owed("financing", "decision", "a decision kind with no module yet", "financing");
const CapitalPlan = owed("capital-plan", "record-type", "the function views name it; its schema is not built");
const CapitalProgramVariance = owed("capital-program-variance", "record-type", "a derived record type with no module yet");
const SecureFinancingRequest = owed("secure-financing", "request", "a request kind with no module yet", "secure financing");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssetReplacementRequested = owed("asset-replacement-requested", "trigger", "a request with no module yet", "a replacement request arrives from Maintain assets or Manage asset end-of-life");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const MonthlyReviewDue = owed("monthly-review-due", "trigger", "a schedule with no module yet", "the monthly review falls due");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const TeamPlanChanged = owed("team-plan-changed", "trigger", "an event with no module yet", "the team plan changes");

// APQC PCF 8.0, element 19209, name: "Manage capital program for assets"
// APQC PCF 8.0, element 19209, definition: "Producing and maintaining a planning schedule and a financial plan to purchase or manufacture assets. Determine the investment plan, monitor capital, and secure the necessary financing in order to realize completion of the program."
// Ours, printed from the slots below, name: "Manage the program for large purchases and builds"
// Ours, printed from the slots below, definition: "Manage the program for large purchases and builds, so that the separate work on large purchases and builds adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the capital plan record. Who takes part is stated by nothing, because the capital plan lists what is bought and built, and not who takes part. The rules it runs by are stated by the decision rights record and the capital project decision. The money it may use is stated by the budget record and the capital plan record. Whether the benefit comes is seen from capital program variance, which activity 10.2.1.2 computes. It is changed or ended only by the decision rights record. It starts when a goal changes, the team plan changes, a replacement request arrives from Maintain assets or Manage asset end-of-life or a period ends. It reads the goal, team plan, budget, spend register, fixed asset and maintenance plan records. It is held to the decision rights and capital project records. The assets agent performs it. It writes the capital plan record. It records the financing decision. It raises a request to secure financing. It computes capital program variance."
export const e10_2_1: Element = {
  id: "10.2.1", level: 3, parent: E10_2,
  pcf_id: 19209,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: CapitalPlan, words: "large purchases and builds" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    members: proposed({ none: "the capital plan lists what is bought and built, and not who takes part" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: DecisionRights }, { decision: CapitalProjectDecision }], TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: CapitalPlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: CapitalProgramVarianceComputation, from: E10_2_1_2 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CapitalPlan, type: "stored", place: "inside" },
    { record: CapitalProgramVariance, type: "computed", place: "inside", by: CapitalProgramVarianceComputation },
    { record: FinancingDecision, type: "stored", place: "inside" },
    { record: SecureFinancingRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: CapitalProjectDecision, source: E10 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: TeamPlanChanged },
    { kind: "request", ref: AssetReplacementRequested },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("realize completion of the program", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19210, name: "Define capital investment plan"
// APQC PCF 8.0, element 19210, definition: "Establishing what funds will be invested in the construction of assets for the advancement of established business objectives."
// Ours, printed from the slots below, name: "Write the plan for the large purchases and builds of the coming year"
// Ours, printed from the slots below, definition: "Write the plan for the large purchases and builds of the coming year, so that those who work on the large purchases and builds of the coming year reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the capital plan record. Who does each part is stated by nothing, because the capital plan says what is needed and by which month, and not who gets it. By when each part is done is stated by the capital plan record. The money and hours it may use are stated by the capital plan record and the budget record. What it takes for granted is stated by the budget record. Whether it is on course is seen from capital program variance, which activity 10.2.1.2 computes. It is approved only by the decision rights record. It starts when a goal changes, the team plan changes, a replacement request arrives from Maintain assets or Manage asset end-of-life or a period ends. It reads the goal, team plan, budget, fixed asset and maintenance plan records. It is held to the decision rights and capital project records. The assets agent performs it. It writes the capital plan record."
export const e10_2_1_1: Element = {
  id: "10.2.1.1", level: 4, parent: E10_2_1,
  pcf_id: 19210,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: CapitalPlan, words: "the large purchases and builds of the coming year" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    who: proposed({ none: "the capital plan says what is needed and by which month, and not who gets it" }, TEMPLATE_DRAFT),
    dates: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: CapitalPlan }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: CapitalProgramVarianceComputation, from: E10_2_1_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CapitalPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_2_1 },
    { ref: CapitalProjectDecision, source: E10_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19211, name: "Monitor capital program"
// APQC PCF 8.0, element 19211, definition: "Monitoring plans on capital projects. Capital projects can be purchasing buildings, lands, etc."
// Ours, printed from the slots below, name: "Monitor the performance of spending on large purchases and builds"
// Ours, printed from the slots below, definition: "Monitor the performance of spending on large purchases and builds, so that where spending on large purchases and builds falls short is seen while there is still time to act. What was expected is stated by the capital plan record. What happened is stated by the spend register record. How far apart the two are is capital program variance, which activity 10.2.1.2 computes. Why they differ is stated by nothing, because no record says why the spending left the plan. What is done about it is stated by nothing, because no request or decision follows when the spending leaves the plan. It starts when the monthly review falls due. It reads the capital plan and spend register records. It is held to the decision rights and capital project records. The assets agent performs it. It computes capital program variance."
export const e10_2_1_2: Element = {
  id: "10.2.1.2", level: 4, parent: E10_2_1,
  pcf_id: 19211,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: CapitalPlan, words: "spending on large purchases and builds" }, {
    expected: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    happened: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    gap: proposed({ computed: CapitalProgramVarianceComputation, from: E10_2_1_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why the spending left the plan" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no request or decision follows when the spending leaves the plan" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CapitalProgramVariance, type: "computed", place: "inside", by: CapitalProgramVarianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: MonthlyReviewDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19212, name: "Secure construction financing"
// APQC PCF 8.0, element 19212, definition: "Acquiring the loans needed to construct necessary assets."
// Ours, printed from the slots below, name: "Make the decision about how to pay for a large purchase or build that cash does not cover"
// Ours, printed from the slots below, definition: "Make the decision about how to pay for a large purchase or build that cash does not cover, so that the choice about how to pay for a large purchase or build that cash does not cover is made once, by the one who may make it, for reasons that can be read later. The question is stated by the capital plan record. What could be chosen is stated by the capital plan record. The options are judged by the budget record. What is known about each option is stated by the capital plan record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to secure financing that activity 10.2.1.3 raises. It starts when a goal changes, the team plan changes, a replacement request arrives from Maintain assets or Manage asset end-of-life or a period ends. It reads the capital plan and budget records. It is held to the decision rights and capital project records. The founder performs it. It writes the capital plan record. It records the financing decision. It raises a request to secure financing."
export const e10_2_1_3: Element = {
  id: "10.2.1.3", level: 4, parent: E10_2_1,
  pcf_id: 19212,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: CapitalPlan, words: "how to pay for a large purchase or build that cash does not cover" }, {
    question: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    options: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Budget }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: CapitalPlan }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: SecureFinancingRequest, raised_by: E10_2_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CapitalPlan, type: "stored", place: "inside" },
    { record: FinancingDecision, type: "stored", place: "inside" },
    { record: SecureFinancingRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_2_1 },
    { ref: CapitalProjectDecision, source: E10_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
