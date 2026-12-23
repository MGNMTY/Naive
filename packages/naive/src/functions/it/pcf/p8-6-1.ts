// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_3_7_3, E8_6, E8_6_1, E8_6_1_6, E8_6_4, E8_6_5 } from "./handles.ts";
import { E13_4_3 } from "../../capabilities/pcf/handles.ts";
import { E5_3_2, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, PerformanceTemplate, PolicyTemplate, ProcessTemplate, RequirementTemplate, RoleTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChangeControlConformanceComputation = owed("change-control-conformance", "computation", "a computation with no module yet");
const DeploymentOutcomesComputation = owed("deployment-outcomes", "computation", "a computation with no module yet");
const DeploymentStandardsDecision = owed("deployment-standards", "decision", "a decision kind with no module yet", "deployment standards");
const DeploymentOutcomes = owed("deployment-outcomes", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const DeploymentOutcomesCrossedLine = owed("deployment-outcomes-crossed-line", "trigger", "an event with no module yet", "deployment outcomes cross a line");
const FirstDeployment = owed("first-deployment", "trigger", "an event with no module yet", "the first deployment");

// APQC PCF 8.0, element 20825, name: "Develop and manage service/solution deployment strategy"
// APQC PCF 8.0, element 20825, definition: "Creating and implementing a strategy for the deployment of IT service/solution. Define all of the activities that make the IT function available for use. Establish the change policies for IT services and solutions. Define the deployment process, procedures, and tools. Select the most feasible and practical methodologies for the deployment process."
// Ours, printed from the slots below, name: "Develop the strategy for putting IT changes into use"
// Ours, printed from the slots below, definition: "Develop the strategy for putting IT changes into use, so that the separate choices about putting IT changes into use pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the software release record. The approach chosen is stated by the deployment standards decision. What it chooses not to do is stated by the deployment standards decision. Why it should work is stated by the change request record. Whether it works is seen from deployment outcomes, which activity 8.6.1.6 computes. It is settled, and changed, only by the decision rights record. It starts when the first deployment or deployment outcomes cross a line. It reads the process, team plan, software release and change request records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the policy record. It records the deployment standards decision. It computes deployment outcomes."
export const e8_6_1: Element = {
  id: "8.6.1", level: 3, parent: E8_6,
  pcf_id: 20825,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: ChangeRequest, words: "putting IT changes into use" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    approach: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    progress: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DeploymentStandardsDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: DeploymentOutcomes, type: "computed", place: "inside", by: DeploymentOutcomesComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FirstDeployment },
    { kind: "event", ref: DeploymentOutcomesCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E13_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 20826, name: "Assess IT deployment business impact"
// APQC PCF 8.0, element 20826, definition: "Evaluate the impact of IT deployment (products/services) on the business. Compare pre and post development performance, behavior of resources, and cost to assess organizational benefit."
// Ours, printed from the slots below, name: "Make the assessment of the effect of IT changes on the business's work"
// Ours, printed from the slots below, definition: "Make the assessment of the effect of IT changes on the business's work, so that whether the effect of IT changes on the business's work is good enough is known from evidence, and something is done about it. What is looked at is stated by the change request record. It is held against the process record. The evidence is stated by deployment outcomes, which activity 8.6.1.6 computes. What was found is stated by the deployment standards decision. Who judges is stated by the team plan record. What is done about it is stated by the deployment standards decision. It starts when the first deployment or deployment outcomes cross a line. It reads the process, change request and deployment outcomes records. It is held to the decision rights and delegation records. The IT agent performs it. It records the deployment standards decision."
export const e8_6_1_1: Element = {
  id: "8.6.1.1", level: 4, parent: E8_6_1,
  pcf_id: 20826,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Process, words: "the effect of IT changes on the business's work" }, {
    of: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    against: proposed({ record: Process }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    found: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeploymentStandardsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ChangeRequest, place: "inside" },
    { record: DeploymentOutcomes, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess organizational benefit", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20827, name: "Establish IT deployment policies"
// APQC PCF 8.0, element 20827, definition: "Defining deployment policies regarding IT services and solutions to allow employees to plan accordingly. Reduce the negative impact to the user community."
// Ours, printed from the slots below, name: "Establish the policy on putting IT changes into use"
// Ours, printed from the slots below, definition: "Establish the policy on putting IT changes into use, so that every case of putting IT changes into use is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from change control conformance, which activity 8.3.7.3 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the deployment standards decision is taken. It reads the process and deployment standards records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the policy record."
export const e8_6_1_2: Element = {
  id: "8.6.1.2", level: 4, parent: E8_6_1,
  pcf_id: 20827,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: ChangeRequest, words: "putting IT changes into use" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ChangeControlConformanceComputation, from: E8_3_7_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: DeploymentStandardsDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20828, name: "Define and create deployment procedure workflow"
// APQC PCF 8.0, element 20828, definition: "Outlining processes, methods, and equipment for deployment of IT solutions. Manage core operations servers like subversion server, production server, and development server, to make the IT services and solutions available for internal/client use."
// Ours, printed from the slots below, name: "Write the process for taking an IT change from approval to use"
// Ours, printed from the slots below, definition: "Write the process for taking an IT change from approval to use, so that taking an IT change from approval to use comes out the same way each time, whoever does the work. What starts it is stated by the change request record. What it takes in is stated by the change request record and the software release record. The steps are stated by the deployment standards decision. The rules it is held to are stated by the policy record. What comes out is stated by the software release record. Whether it goes right is seen from deployment outcomes, which activity 8.6.1.6 computes. Who answers for it is stated by the process record. It starts when the policy record is written. It reads the process and policy records. It is held to the decision rights and delegation records. The IT agent performs it. It records the deployment standards decision."
export const e8_6_1_3: Element = {
  id: "8.6.1.3", level: 4, parent: E8_6_1,
  pcf_id: 20828,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SoftwareRelease, words: "taking an IT change from approval to use" }, {
    start: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ChangeRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    steps: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    watched: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeploymentStandardsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make the IT services and solutions available for internal / client use", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20829, name: "Define IT change/release standards"
// APQC PCF 8.0, element 20829, definition: "Establishing guidelines for the changed/released IT services and solutions to meet business objectives with optimum utilization."
// Ours, printed from the slots below, name: "Set each requirement of any IT change or release"
// Ours, printed from the slots below, definition: "Set each requirement of any IT change or release, so that whoever makes any IT change or release, and whoever checks it, mean the same thing by done. What must hold is stated by the deployment standards decision. Where it comes from is stated by the policy record. What must meet it is stated by the change request record and the software release record. By when it must hold is stated by the change request record. That it holds is shown by the software release record. It is changed or dropped only by the decision rights record. It starts when the policy record is written. It reads the change request, software release, deployment outcomes and policy records. It is held to the decision rights record. The founder performs it. It records the deployment standards decision."
export const e8_6_1_4: Element = {
  id: "8.6.1.4", level: 4, parent: E8_6_1,
  pcf_id: 20829,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: SoftwareRelease, words: "any IT change or release" }, {
    must_hold: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Policy }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: ChangeRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    due: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    check: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeploymentStandardsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: DeploymentOutcomes, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_6_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet business objectives with optimum utilization", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20830, name: "Assign deployment approval responsibilities"
// APQC PCF 8.0, element 20830, definition: "Coordinating development approval responsibilities based on defined change standards."
// Ours, printed from the slots below, name: "Assign each role in approving IT changes"
// Ours, printed from the slots below, definition: "Assign each role in approving IT changes, so that every part of approving IT changes has one holder who knows it is theirs. What its holder answers for is stated by the deployment standards decision. What its holder may decide is stated by the decision rights record and the delegation record. What its holder must be able to do is stated by the team plan record. Who holds it is stated by the delegation record. Who oversees it is stated by the delegation record. Who stands in is stated by nothing, because no record names a stand-in for the person who approves. It starts when the first deployment or deployment outcomes cross a line. It reads the team plan and deployment standards records. It is held to the decision rights and delegation records. The founder performs it. It records the deployment standards decision."
export const e8_6_1_5: Element = {
  id: "8.6.1.5", level: 4, parent: E8_6_1,
  pcf_id: 20830,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: Delegation, words: "approving IT changes" }, {
    does: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    may: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    holder: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names a stand-in for the person who approves" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeploymentStandardsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: DeploymentStandardsDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_6_1 },
    { ref: Delegation, source: E8_6_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20831, name: "Analyze deployments outcomes"
// APQC PCF 8.0, element 20831, definition: "Evaluating the impact (pros and cons) of IT services deployment."
// Ours, printed from the slots below, name: "Work out the performance of the work of releasing IT changes"
// Ours, printed from the slots below, definition: "Work out the performance of the work of releasing IT changes, so that where the work of releasing IT changes falls short is seen while there is still time to act. What was expected is stated by the deployment standards decision. What happened is stated by the software release record. How far apart the two are is deployment outcomes, which activity 8.6.1.6 computes. Why they differ is stated by the incident record. What is done about it is stated by the deployment standards decision. It starts when the first deployment or deployment outcomes cross a line. It reads the software release record. It is held to the decision rights and delegation records. The IT agent performs it. It computes deployment outcomes."
export const e8_6_1_6: Element = {
  id: "8.6.1.6", level: 4, parent: E8_6_1,
  pcf_id: 20831,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SoftwareRelease, words: "the work of releasing IT changes" }, {
    expected: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    happened: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    gap: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeploymentOutcomes, type: "computed", place: "inside", by: DeploymentOutcomesComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SoftwareRelease, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
