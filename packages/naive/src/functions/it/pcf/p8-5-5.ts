// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_5, E8_5_5, E8_5_5_1, E8_5_5_1_1, E8_5_5_1_2, E8_5_5_1_3, E8_5_5_1_5, E8_7_6_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, IssueTemplate, PlanTemplate, ProcessTemplate, ProgramTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { InstructionFile } from "../../../records/types/instruction-file.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const OperationsHealthComputation = owed("operations-health", "computation", "a computation with no module yet");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const ChangeAsked = owed("change", "request", "a request kind with no module yet", "change");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const BugAssignedToSolution = owed("bug-assigned-to-solution", "trigger", "an event with no module yet", "a bug is assigned to a solution");
const SupportCaseAssignedToSolution = owed("support-case-assigned-to-solution", "trigger", "an event with no module yet", "a support case is assigned to a solution");

// APQC PCF 8.0, element 20817, name: "Perform service/solution maintenance and testing"
// APQC PCF 8.0, element 20817, definition: "Engaging in all aspects of service/solution maintenance and testing includes all preventative, routine, and corrective activates. Ensure that IT service/solution are functioning properly and regulations where applicable."
// Ours, printed from the slots below, name: "Run the program for keeping software in working order"
// Ours, printed from the slots below, definition: "Run the program for keeping software in working order, so that the separate work on keeping software in working order adds up to one lasting benefit. The benefit it serves is stated by the it service level record. The work it holds together is stated by the bug record and the support case record. Who takes part is stated by the activity assignments record. The rules it runs by are stated by the instruction file record. The money it may use is stated by the budget record. Whether the benefit comes is seen from the bug record. It is changed or ended only by the decision rights record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, support case, product and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5: Element = {
  id: "8.5.5", level: 3, parent: E8_5,
  pcf_id: 20817,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Bug, words: "keeping software in working order" }, {
    benefit: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    work: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    members: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    rules: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ record: Bug }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BugAssignedToSolution },
    { kind: "event", ref: SupportCaseAssignedToSolution },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20818, name: "Execute IT service/solution maintenance lifecycle"
// APQC PCF 8.0, element 20818, definition: "Executing IT service/solution maintenance lifecycle in order to reduce maintenance costs and increase reliability of IT infrastructure concerning service/solution related problems."
// Ours, printed from the slots below, name: "Run the process for repairing software from first report to finished fix"
// Ours, printed from the slots below, definition: "Run the process for repairing software from first report to finished fix, so that repairing software from first report to finished fix comes out the same way each time, whoever does the work. What starts it is stated by the bug record and the support case record. What it takes in is stated by the bug record, the support case record and the configuration item record. The steps are stated by the instruction file record. The rules it is held to are stated by the architecture principle record. What comes out is stated by a change request that activity 8.5.5.1 raises. Whether it goes right is seen from the bug record. Who answers for it is stated by the activity assignments record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, support case, product and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5_1: Element = {
  id: "8.5.5.1", level: 4, parent: E8_5_5,
  pcf_id: 20818,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.67), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Bug, words: "repairing software from first report to finished fix" }, {
    start: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Bug }, { record: SupportCase }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    steps: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    result: proposed({ request: ChangeAsked, raised_by: E8_5_5_1 }, TEMPLATE_DRAFT),
    watched: proposed({ record: Bug }, TEMPLATE_DRAFT),
    owner: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("reduce maintenance costs", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20819, name: "Assess IT remediation"
// APQC PCF 8.0, element 20819, definition: "Evaluate plans to address information technology environmental adulteration for rectification efforts."
// Ours, printed from the slots below, name: "Carry out the assessment of the proposed repair of faulty software"
// Ours, printed from the slots below, definition: "Carry out the assessment of the proposed repair of faulty software, so that whether the proposed repair of faulty software is good enough is known from evidence, and something is done about it. What is looked at is stated by the bug record and the support case record. It is held against the requirement record. The evidence is stated by the configuration item record and the support case record. What was found is stated by a change request that task 8.5.5.1.1 raises. Who judges is stated by the activity assignments record. What is done about it is stated by a change request that task 8.5.5.1.3 raises. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, support case and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_1: Element = {
  id: "8.5.5.1.1", level: 5, parent: E8_5_5_1,
  pcf_id: 20819,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Bug, words: "the proposed repair of faulty software" }, {
    of: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: SupportCase }], TEMPLATE_DRAFT),
    found: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to address information technology environmental adulteration for rectification efforts", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20820, name: "Modify service/solution design"
// APQC PCF 8.0, element 20820, definition: "Redesign the roadmap to seek solution or service with an overall process flow and impact timeframe."
// Ours, printed from the slots below, name: "Draw up each change to the design of software already in use"
// Ours, printed from the slots below, definition: "Draw up each change to the design of software already in use, so that the design of software already in use is altered on purpose, and what depended on the old way still works. What is altered is stated by a change request that task 8.5.5.1.2 raises. Why it is made is stated by the bug record. Whom and what it touches is stated by the configuration item record and the change request record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by the change request record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, product and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_2: Element = {
  id: "8.5.5.1.2", level: 5, parent: E8_5_5_1,
  pcf_id: 20820,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Product, words: "the design of software already in use" }, {
    from_to: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_2 }, TEMPLATE_DRAFT),
    reason: proposed({ record: Bug }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ConfigurationItem }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to seek solution or service with an overall process flow and impact timeframe", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20821, name: "Perform IT service/solution remediation"
// APQC PCF 8.0, element 20821, definition: "Administering the efforts and activities for IT service/solution remediation. This process element requires the organization to create plans for corrective action in collaboration with government agencies and pertinent professional services agencies which specialize in remediation efforts relevant to the organization's service/solution. Additionally, the organization needs to consult experts to validate the plan, determine resources allocation, resolve any legal concerns, and formulate a company- wide policy for IT service/solution remediation."
// Ours, printed from the slots below, name: "Repair each issue with software already in use"
// Ours, printed from the slots below, definition: "Repair each issue with software already in use, so that what has gone wrong with software already in use is put right, and does not come back. What went wrong is stated by the bug record and the support case record. Whom it harms, and how badly, is stated by the bug record and the support case record. Why it happened is stated by the support case record. What puts it right is stated by a change request that task 8.5.5.1.3 raises. Who answers for it is stated by nothing, because a bug names no one who answers for it. That it is over is shown by the bug record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, support case and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_3: Element = {
  id: "8.5.5.1.3", level: 5, parent: E8_5_5_1,
  pcf_id: 20821,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("repair", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Bug, words: "software already in use" }, {
    what: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    harmed: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_3 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "a bug names no one who answers for it" }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Bug }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20822, name: "Manage service/solution operations"
// APQC PCF 8.0, element 20822, definition: "Understanding customer requirements. Managing services/solutions based on the requirements. Develop components for providing the requirements. Train resources to provide support. Confirm the customer experience post- sale. Evaluate the performance of service/solution. Communicate the results to the management."
// Ours, printed from the slots below, name: "Run the system for customers' daily use of company software"
// Ours, printed from the slots below, definition: "Run the system for customers' daily use of company software, so that those who rely on customers' daily use of company software can count on it to work, and know what happens when it does not. What it does for its users is stated by the product record. What it is made of is stated by the configuration item record. What it is connected to is stated by the connection record. Who uses it is stated by the service record and the support case record. How well it is working is seen from operations health, which activity 8.7.6.1 computes. What happens when it fails is stated by the incident record. Who answers for it is stated by the configuration item record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the support case, product and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_4: Element = {
  id: "8.5.5.1.4", level: 5, parent: E8_5_5_1,
  pcf_id: 20822,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: ConfigurationItem, words: "customers' daily use of company software" }, {
    does: proposed({ record: Product }, TEMPLATE_DRAFT),
    parts: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed([{ record: Service }, { record: SupportCase }], TEMPLATE_DRAFT),
    state: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20823, name: "Prepare fixed/enhanced service/solution packaging"
// APQC PCF 8.0, element 20823, definition: "Developing packaging for fixed/enhanced service/solution based on the standalone or bundled offerings to be used by the organization."
// Ours, printed from the slots below, name: "Draw up the plan for sending out repaired or improved software"
// Ours, printed from the slots below, definition: "Draw up the plan for sending out repaired or improved software, so that those who work on sending out repaired or improved software reach one result by a date, and each knows their part. The result it is meant to reach is stated by a change request that task 8.5.5.1.5 raises. The work that gets there is stated by a change request that task 8.5.5.1.5 raises. Who does each part is stated by the change request record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request names no money and no hours. What it takes for granted is stated by nothing, because a change request does not say what it takes for granted. Whether it is on course is seen from the software release record. It is approved only by the decision rights record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the product, configuration item and change records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_5: Element = {
  id: "8.5.5.1.5", level: 5, parent: E8_5_5_1,
  pcf_id: 20823,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "sending out repaired or improved software" }, {
    result: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_5 }, TEMPLATE_DRAFT),
    work: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_5 }, TEMPLATE_DRAFT),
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
    { record: ConfigurationItem, place: "inside" },
    { record: ChangeAsked, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
