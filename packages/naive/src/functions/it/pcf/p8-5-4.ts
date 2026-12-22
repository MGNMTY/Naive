// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_5, E8_5_4, E8_5_4_1, E8_5_4_1_1, E8_5_4_1_2, E8_5_4_1_3, E8_5_4_1_4, E8_5_4_1_5, E8_5_4_1_6, E8_5_4_1_7, E8_6_1_6, E8_6_5 } from "./handles.ts";
import { E13_3_2 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, DesignTemplate, IssueTemplate, PlanTemplate, ProcessTemplate, ProjectTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../records/types/instruction-file.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";
import { VersionScope } from "../../../records/types/version-scope.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DeploymentOutcomesComputation = owed("deployment-outcomes", "computation", "a computation with no module yet");
const SolutionArchitectureDecision = owed("solution-architecture", "decision", "a decision kind with no module yet", "solution architecture");
const ChangeAsked = owed("change", "request", "a request kind with no module yet", "change");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const RequirementScheduled = owed("requirement-scheduled", "trigger", "an event with no module yet", "a requirement is scheduled");
const SolutionArchitectureDecided = owed("solution-architecture-decided", "trigger", "an event with no module yet", "a solution architecture is decided");

// APQC PCF 8.0, element 20808, name: "Execute IT service/solution creation and testing"
// APQC PCF 8.0, element 20808, definition: "Understanding customer requirements. Design the IT services and solutions based on the requirements. Develop components for providing the requirements. Train resources to provide support. Test the IT services and solutions in advance. Confirm the customer experience post-sale."
// Ours, printed from the slots below, name: "Carry out the project for new or improved software"
// Ours, printed from the slots below, definition: "Carry out the project for new or improved software, so that new or improved software is finished once, on time, for what was agreed. What it makes is stated by a change request that activity 8.5.4.1 raises. What is in it and out of it is stated by the version scope record. When it starts and ends is stated by the requirement record. The money and hours it may use are stated by the budget record. Who works on it is stated by the team plan record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the product, requirement, bug, architecture principle, instruction file and venture data model records. The IT agent performs it. It raises a change request."
export const e8_5_4: Element = {
  id: "8.5.4", level: 3, parent: E8_5,
  pcf_id: 20808,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Product, words: "new or improved software" }, {
    result: proposed({ request: ChangeAsked, raised_by: E8_5_4_1 }, TEMPLATE_DRAFT),
    scope: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    dates: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    people: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SolutionArchitectureDecided },
    { kind: "event", ref: RequirementScheduled },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E8_6_5,"kind":"input"},{"to":E13_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20809, name: "Execute IT service/solution development lifecycle"
// APQC PCF 8.0, element 20809, definition: "Executing an information system, aiming to produce a high quality system that meets or exceeds customer expectations, reaches completion within time and cost estimates, and is inexpensive to maintain and cost-effective to enhance."
// Ours, printed from the slots below, name: "Run the process for making software from first need to finished package"
// Ours, printed from the slots below, definition: "Run the process for making software from first need to finished package, so that making software from first need to finished package comes out the same way each time, whoever does the work. What starts it is stated by the requirement record and the solution architecture decision. What it takes in is stated by the requirement record, the bug record and the product record. The steps are stated by the instruction file record. The rules it is held to are stated by the architecture principle record. What comes out is stated by a change request that activity 8.5.4.1 raises. Whether it goes right is seen from deployment outcomes, which activity 8.6.1.6 computes. Who answers for it is stated by the activity assignments record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the product, requirement, bug, architecture principle, instruction file and venture data model records. The IT agent performs it. It raises a change request."
export const e8_5_4_1: Element = {
  id: "8.5.4.1", level: 4, parent: E8_5_4,
  pcf_id: 20809,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ChangeRequest, words: "making software from first need to finished package" }, {
    start: proposed([{ record: Requirement }, { decision: SolutionArchitectureDecision }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Requirement }, { record: Bug }, { record: Product }], TEMPLATE_DRAFT),
    steps: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    result: proposed({ request: ChangeAsked, raised_by: E8_5_4_1 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    owner: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to produce a high quality system that meets or exceeds customer expectations", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20810, name: "Assess and validate IT service/solution requirements"
// APQC PCF 8.0, element 20810, definition: "Evaluating and validating the requirements and needs of IT service/solution."
// Ours, printed from the slots below, name: "Carry out the assessment of the list of what new software must do"
// Ours, printed from the slots below, definition: "Carry out the assessment of the list of what new software must do, so that whether the list of what new software must do is good enough is known from evidence, and something is done about it. What is looked at is stated by the requirement record. It is held against the product record. The evidence is stated by the bug record and the product record. What was found is stated by a change request that task 8.5.4.1.1 raises. Who judges is stated by the activity assignments record. What is done about it is stated by the requirement record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement, product and bug records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_1: Element = {
  id: "8.5.4.1.1", level: 5, parent: E8_5_4_1,
  pcf_id: 20810,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Requirement, words: "the list of what new software must do" }, {
    of: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    against: proposed({ record: Product }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Bug }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20811, name: "Create service/solution design"
// APQC PCF 8.0, element 20811, definition: "Formulating a design for service/solution that helps an organization to meet its objectives. Develop a new framework for molding the service/solution processes into a coherent and structured form."
// Ours, printed from the slots below, name: "Draw the design of each new piece of software in full detail"
// Ours, printed from the slots below, definition: "Draw the design of each new piece of software in full detail, so that whoever makes each new piece of software in full detail knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by a change request that task 8.5.4.1.2 raises. How it behaves in use is stated by a change request that task 8.5.4.1.2 raises. What it must stay within is stated by the architecture principle record and the venture data model record. Why this was chosen is stated by the solution architecture decision. That it works is shown by a change request that task 8.5.4.1.3 raises. It is approved only by the decision rights record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement, product, architecture principle and venture data model records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_2: Element = {
  id: "8.5.4.1.2", level: 5, parent: E8_5_4_1,
  pcf_id: 20811,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: Requirement, words: "each new piece of software in full detail" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_2 }, TEMPLATE_DRAFT),
    behaves: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_2 }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ArchitecturePrinciple }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    why: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_3 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet its objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20812, name: "Build and test IT service/solution components"
// APQC PCF 8.0, element 20812, definition: "Building and testing new components required for the development of IT services and solutions."
// Ours, printed from the slots below, name: "Build and test each change to one single part of a software solution"
// Ours, printed from the slots below, definition: "Build and test each change to one single part of a software solution, so that one single part of a software solution is altered on purpose, and what depended on the old way still works. What is altered is stated by a change request that task 8.5.4.1.3 raises. Why it is made is stated by the requirement record and the bug record. Whom and what it touches is stated by the change request record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by a change request that task 8.5.4.1.3 raises. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement, bug, architecture principle, instruction file and venture data model records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_3: Element = {
  id: "8.5.4.1.3", level: 5, parent: E8_5_4_1,
  pcf_id: 20812,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("build and test", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangeRequest, words: "one single part of a software solution" }, {
    from_to: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_3 }, TEMPLATE_DRAFT),
    reason: proposed([{ record: Requirement }, { record: Bug }], TEMPLATE_DRAFT),
    touches: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20813, name: "Integrate IT components and services"
// APQC PCF 8.0, element 20813, definition: "Combining the newly built IT component along with IT services in order to gain optimum output."
// Ours, printed from the slots below, name: "Build each change to the way new and existing software work together"
// Ours, printed from the slots below, definition: "Build each change to the way new and existing software work together, so that the way new and existing software work together is altered on purpose, and what depended on the old way still works. What is altered is stated by a change request that task 8.5.4.1.4 raises. Why it is made is stated by the requirement record. Whom and what it touches is stated by the change request record and the connection record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by a change request that task 8.5.4.1.5 raises. It starts when a solution architecture is decided or a requirement is scheduled. It reads the architecture principle, instruction file and venture data model records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_4: Element = {
  id: "8.5.4.1.4", level: 5, parent: E8_5_4_1,
  pcf_id: 20813,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Connection, words: "the way new and existing software work together" }, {
    from_to: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_4 }, TEMPLATE_DRAFT),
    reason: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ChangeRequest }, { record: Connection }], TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("gain optimum output", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20814, name: "Execute IT service/solution validation"
// APQC PCF 8.0, element 20814, definition: "Validating that the proposed IT service/solution is feasible and provides the needed services for the customer."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between finished software and what customers need"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between finished software and what customers need, so that whether the fit between finished software and what customers need is good enough is known from evidence, and something is done about it. What is looked at is stated by a change request that task 8.5.4.1.4 raises. It is held against the requirement record and the product record. The evidence is stated by a change request that task 8.5.4.1.3 raises. What was found is stated by a change request that task 8.5.4.1.5 raises. Who judges is stated by the activity assignments record. What is done about it is stated by a change request that task 8.5.4.1.6 raises. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement and product records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_5: Element = {
  id: "8.5.4.1.5", level: 5, parent: E8_5_4_1,
  pcf_id: 20814,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Requirement, words: "the fit between finished software and what customers need" }, {
    of: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_4 }, TEMPLATE_DRAFT),
    against: proposed([{ record: Requirement }, { record: Product }], TEMPLATE_DRAFT),
    evidence: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_3 }, TEMPLATE_DRAFT),
    found: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20815, name: "Bundle service/solution deployment packaging"
// APQC PCF 8.0, element 20815, definition: "Creating and implementing a strategy for the deployment of IT service/solution by defining all of the activities that make the IT function available for use. Define the deployment process, procedures, and tools. Select the most feasible and practical methodologies for the deployment process."
// Ours, printed from the slots below, name: "Draw up the plan for putting newly built software into use"
// Ours, printed from the slots below, definition: "Draw up the plan for putting newly built software into use, so that those who work on putting newly built software into use reach one result by a date, and each knows their part. The result it is meant to reach is stated by a change request that task 8.5.4.1.6 raises. The work that gets there is stated by a change request that task 8.5.4.1.6 raises. Who does each part is stated by the change request record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request names no money and no hours. What it takes for granted is stated by nothing, because a change request does not say what it takes for granted. Whether it is on course is seen from the software release record. It is approved only by the decision rights record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the product, instruction file and change records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_6: Element = {
  id: "8.5.4.1.6", level: 5, parent: E8_5_4_1,
  pcf_id: 20815,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "putting newly built software into use" }, {
    result: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_6 }, TEMPLATE_DRAFT),
    work: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_6 }, TEMPLATE_DRAFT),
    who: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a change request names no money and no hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "a change request does not say what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: ChangeAsked, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20816, name: "Manage service/solution process exceptions"
// APQC PCF 8.0, element 20816, definition: "Identifying and resolving internal needs/inquiries for service/solution that cannot be resolved immediately. Research inquiries that require the need of exceptional solutions."
// Ours, printed from the slots below, name: "Settle each issue with building software that the usual steps cannot solve"
// Ours, printed from the slots below, definition: "Settle each issue with building software that the usual steps cannot solve, so that what has gone wrong with building software that the usual steps cannot solve is put right, and does not come back. What went wrong is stated by a change request that task 8.5.4.1.7 raises. Whom it harms, and how badly, is stated by the requirement record. Why it happened is stated by nothing, because no record says why the usual steps did not work. What puts it right is stated by a change request that task 8.5.4.1.7 raises. Who answers for it is stated by the requirement record. That it is over is shown by the change request record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement, architecture principle and change records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_7: Element = {
  id: "8.5.4.1.7", level: 5, parent: E8_5_4_1,
  pcf_id: 20816,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ChangeRequest, words: "building software that the usual steps cannot solve" }, {
    what: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_7 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    cause: proposed({ none: "no record says why the usual steps did not work" }, TEMPLATE_DRAFT),
    fix: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_7 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ChangeAsked, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
