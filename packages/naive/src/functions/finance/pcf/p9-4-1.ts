// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_4, E9_4_1, E9_4_1_3, E9_4_1_4, E9_4_2_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BudgetTemplate, DecisionTemplate, PolicyTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapitalJustificationComputation = owed("capital-justification", "computation", "a computation with no module yet");
const CapitalProjectSpendComputation = owed("capital-project-spend", "computation", "a computation with no module yet");
const CapitalInvestmentPolicyControl = owed("capital-investment-policy", "control", "a rule the function views name, with no module yet", "capital investment policy");
const CapitalProjectDecision = owed("capital-project", "decision", "a decision kind with no module yet", "capital project");
const CapitalJustification = owed("capital-justification", "record-type", "a derived record type with no module yet");
const OpenProjectRequest = owed("open-project", "request", "a request kind with no module yet", "open project");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssetPurchaseProposed = owed("asset-purchase-proposed", "trigger", "an event with no module yet", "an asset purchase is proposed");
const ProjectProposed = owed("project-proposed", "trigger", "an event with no module yet", "a project is proposed");

// APQC PCF 8.0, element 10751, name: "Perform capital planning and project approval"
// APQC PCF 8.0, element 10751, definition: "Preparing a project finance report to solicit approvals in capital projects. Prepare budgets for projects that require heavy investments. Report on project finances to solicit approvals from management."
// Ours, printed from the slots below, name: "Make the decision about which large projects and asset purchases to pay for"
// Ours, printed from the slots below, definition: "Make the decision about which large projects and asset purchases to pay for, so that the choice about which large projects and asset purchases to pay for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the capital project decision. What could be chosen is stated by the project record. The options are judged by the policy record and the goal record. What is known about each option is stated by capital justification, which activity 9.4.1.4 computes, the forecast record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the budget record and a request to open project that activity 9.4.1.3 raises. It starts when a project is proposed or an asset purchase is proposed. It reads the project, fixed asset, lease, goal, strategic initiative, budget and forecast records. It is held to the capital investment policy and decision rights records. The finance agent performs it. It writes the budget and policy records. It records the capital project decision. It raises a request to open project. It computes capital justification."
export const e9_4_1: Element = {
  id: "9.4.1", level: 3, parent: E9_4,
  pcf_id: 10751,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "which large projects and asset purchases to pay for" }, {
    question: proposed({ decision: CapitalProjectDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Project }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Policy }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: CapitalJustificationComputation, from: E9_4_1_4 }, { record: Forecast }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Budget }, { request: OpenProjectRequest, raised_by: E9_4_1_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CapitalProjectDecision, type: "stored", place: "inside" },
    { record: Budget, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: CapitalJustification, type: "computed", place: "inside", by: CapitalJustificationComputation },
    { record: OpenProjectRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: CapitalInvestmentPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProjectProposed },
    { kind: "event", ref: AssetPurchaseProposed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to solicit approvals in capital projects", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10844, name: "Develop capital investment policies and procedures"
// APQC PCF 8.0, element 10844, definition: "Creating procedures and policies to follow for investing in capital projects. Create rules and regulations regarding large investment plans, which require in- depth forecasting for expenditure and revenue."
// Ours, printed from the slots below, name: "Write the policy on putting money into large projects and assets"
// Ours, printed from the slots below, definition: "Write the policy on putting money into large projects and assets, so that every case of putting money into large projects and assets is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the capital project decision and capital project spend, which activity 9.4.2.3 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for putting money into large projects and assets, so that putting money into large projects and assets comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the project record, the fixed asset record, the lease record and the forecast record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the capital project decision and the budget record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when a project is proposed or an asset purchase is proposed. It reads the goal and forecast records. It is held to the capital investment policy and decision rights records. The finance agent performs it. It writes the policy record."
export const e9_4_1_1: Element = {
  id: "9.4.1.1", level: 4, parent: E9_4_1,
  pcf_id: 10844,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Project, words: "putting money into large projects and assets" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ decision: CapitalProjectDecision }, { computed: CapitalProjectSpendComputation, from: E9_4_2_3 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Project, words: "putting money into large projects and assets" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Project }, { record: FixedAsset }, { record: Lease }, { record: Forecast }], TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed([{ decision: CapitalProjectDecision }, { record: Budget }], TEMPLATE_DRAFT),
      watched: proposed({ record: Process }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10845, name: "Develop and approve capital expenditure plans and budgets"
// APQC PCF 8.0, element 10845, definition: "Creating budgets and soliciting approvals for capital projects. Prepare budgets for projects that require heavy investments. Secure approvals from management."
// Ours, printed from the slots below, name: "Prepare the budget for large projects and asset purchases"
// Ours, printed from the slots below, definition: "Prepare the budget for large projects and asset purchases, so that what is spent on large projects and asset purchases is decided before it is spent. What the money is for is stated by the project record and the strategic initiative record. How much is stated by the budget record. The period it covers is stated by the budget record. What has been spent is seen from capital project spend, which activity 9.4.2.3 computes. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. It starts when a project is proposed or an asset purchase is proposed. It reads the capital project, budget, forecast, goal, strategic initiative and project records. It is held to the capital investment policy and decision rights records. The finance agent performs it. It writes the budget record."
export const e9_4_1_2: Element = {
  id: "9.4.1.2", level: 4, parent: E9_4_1,
  pcf_id: 10845,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: Project, words: "large projects and asset purchases" }, {
    for: proposed([{ record: Project }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    amount: proposed({ record: Budget }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ computed: CapitalProjectSpendComputation, from: E9_4_2_3 }, TEMPLATE_DRAFT),
    over: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Budget, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalProjectDecision, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CapitalInvestmentPolicyControl, source: E9_4_1 },
    { ref: DecisionRights, source: E9_4_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10846, name: "Review and approve capital projects and fixed-asset acquisitions"
// APQC PCF 8.0, element 10846, definition: "Evaluating and supporting capital investments in projects and fixed assets. Confirm details of capital projects. Secure approvals from managements for large investments."
// Ours, printed from the slots below, name: "Make the decision about each large project or asset purchase that is proposed"
// Ours, printed from the slots below, definition: "Make the decision about each large project or asset purchase that is proposed, so that the choice about each large project or asset purchase that is proposed is made once, by the one who may make it, for reasons that can be read later. The question is stated by the capital project decision. What could be chosen is stated by the project record and the capital project decision. The options are judged by the policy record. What is known about each option is stated by capital justification, which activity 9.4.1.4 computes and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to open project that activity 9.4.1.3 raises. It starts when the budget record is written. It reads the capital justification, project, fixed asset, lease and budget records. It is held to the capital investment policy and decision rights records. The founder performs it. It records the capital project decision. It raises a request to open project."
export const e9_4_1_3: Element = {
  id: "9.4.1.3", level: 4, parent: E9_4_1,
  pcf_id: 10846,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "each large project or asset purchase that is proposed" }, {
    question: proposed({ decision: CapitalProjectDecision }, TEMPLATE_DRAFT),
    options: proposed([{ record: Project }, { decision: CapitalProjectDecision }], TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: CapitalJustificationComputation, from: E9_4_1_4 }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: OpenProjectRequest, raised_by: E9_4_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CapitalProjectDecision, type: "stored", place: "inside" },
    { record: OpenProjectRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalJustification, place: "inside" },
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CapitalInvestmentPolicyControl, source: E9_4_1 },
    { ref: DecisionRights, source: E9_4_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10847, name: "Conduct financial justification for project approval"
// APQC PCF 8.0, element 10847, definition: "Reviewing all project business cases in order to substantiate projected financial gains. Validate any project's business case. Juxtapose the benefits derived from moving a project forward against the associated costs."
// Ours, printed from the slots below, name: "Make the assessment of the money a proposed project would earn back"
// Ours, printed from the slots below, definition: "Make the assessment of the money a proposed project would earn back, so that whether the money a proposed project would earn back is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record, the fixed asset record and the lease record. It is held against the policy record and the goal record. The evidence is stated by the project record and the forecast record. What was found is stated by capital justification, which activity 9.4.1.4 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the capital project decision. It starts when a project is proposed or an asset purchase is proposed. It reads the project, fixed asset, lease, forecast and goal records. It is held to the capital investment policy record. The finance agent performs it. It computes capital justification."
export const e9_4_1_4: Element = {
  id: "9.4.1.4", level: 4, parent: E9_4_1,
  pcf_id: 10847,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the money a proposed project would earn back" }, {
    of: proposed([{ record: Project }, { record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    against: proposed([{ record: Policy }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Forecast }], TEMPLATE_DRAFT),
    found: proposed({ computed: CapitalJustificationComputation, from: E9_4_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: CapitalProjectDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CapitalJustification, type: "computed", place: "inside", by: CapitalJustificationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CapitalInvestmentPolicyControl, source: E9_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("substantiate projected financial gains", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
