// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_4_4_1, E8_5, E8_5_3, E8_5_3_7, E8_5_3_8 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CommunicationTemplate, DesignTemplate, IdeaTemplate, RequestTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../records/types/instruction-file.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ArchitectureConformanceComputation = owed("architecture-conformance", "computation", "a computation with no module yet");
const InformationHealthComputation = owed("information-health", "computation", "a computation with no module yet");
const SolutionArchitectureDecision = owed("solution-architecture", "decision", "a decision kind with no module yet", "solution architecture");
const ArchitectureConformance = owed("architecture-conformance", "record-type", "a derived record type with no module yet");
const PolicyExceptionRequest = owed("policy-exception", "request", "a request kind with no module yet", "policy exception");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const SolutionChanged = owed("solution-changed", "trigger", "an event with no module yet", "a solution is changed");
const SolutionDesigned = owed("solution-designed", "trigger", "an event with no module yet", "a solution is designed");

// APQC PCF 8.0, element 20799, name: "Develop and manage service/solution architecture"
// APQC PCF 8.0, element 20799, definition: "Creating the architecture for the IT services and solutions. Assess architecture and business constraints in order to understand integration requirements. Promote existing architecture. Manage exceptions."
// Ours, printed from the slots below, name: "Guide the design of all company software as one whole"
// Ours, printed from the slots below, definition: "Guide the design of all company software as one whole, so that whoever makes all company software as one whole knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the configuration item record and the connection record. How it behaves in use is stated by the solution architecture decision. What it must stay within is stated by the architecture principle record, the constraints record and the budget record. Why this was chosen is stated by the solution architecture decision. That it works is shown by architecture conformance, which activity 8.5.3.7 computes. It is approved only by the decision rights record. It starts when a solution is designed or a solution is changed. It reads the architecture principle, configuration item, constraints, product, requirement, budget and venture data model records. It is held to the decision rights record. The IT agent performs it. It writes the connection and instruction file records. It records the solution architecture decision. It raises a policy exception request. It computes architecture conformance."
export const e8_5_3: Element = {
  id: "8.5.3", level: 3, parent: E8_5,
  pcf_id: 20799,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("guide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: SolutionArchitectureDecision, words: "all company software as one whole" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    behaves: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }, { record: Budget }], TEMPLATE_DRAFT),
    why: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionArchitectureDecision, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
    { record: InstructionFile, type: "stored", place: "inside" },
    { record: ArchitectureConformance, type: "computed", place: "inside", by: ArchitectureConformanceComputation },
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SolutionDesigned },
    { kind: "event", ref: SolutionChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("understand integration requirements", DEFINITION_CUE, 0.78, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20800, name: "Assess IT application and infrastructure architecture constraints"
// APQC PCF 8.0, element 20800, definition: "Assessing limitations in IT application and infrastructure architecture that may hinder expected performance."
// Ours, printed from the slots below, name: "Carry out the assessment of the room that present systems leave for new software"
// Ours, printed from the slots below, definition: "Carry out the assessment of the room that present systems leave for new software, so that whether the room that present systems leave for new software is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record. It is held against the requirement record. The evidence is stated by the configuration item record. What was found is stated by the solution architecture decision. Who judges is stated by the activity assignments record. What is done about it is stated by the solution architecture decision. It starts when a solution is designed or a solution is changed. It reads the configuration item record. It is held to the decision rights record. The IT agent performs it. It records the solution architecture decision."
export const e8_5_3_1: Element = {
  id: "8.5.3.1", level: 4, parent: E8_5_3,
  pcf_id: 20800,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ConfigurationItem, words: "the room that present systems leave for new software" }, {
    of: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    found: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConfigurationItem, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20801, name: "Assess business constraints on IT service/solution"
// APQC PCF 8.0, element 20801, definition: "Evaluate business limitations that may hinder IT service/solution performance."
// Ours, printed from the slots below, name: "Carry out the assessment of the room that money and business limits leave for new software"
// Ours, printed from the slots below, definition: "Carry out the assessment of the room that money and business limits leave for new software, so that whether the room that money and business limits leave for new software is good enough is known from evidence, and something is done about it. What is looked at is stated by the constraints record and the budget record. It is held against the requirement record. The evidence is stated by the budget record. What was found is stated by the solution architecture decision. Who judges is stated by the activity assignments record. What is done about it is stated by the solution architecture decision. It starts when a solution is designed or a solution is changed. It reads the constraints and budget records. It is held to the decision rights record. The IT agent performs it. It records the solution architecture decision."
export const e8_5_3_2: Element = {
  id: "8.5.3.2", level: 4, parent: E8_5_3,
  pcf_id: 20801,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Constraints, words: "the room that money and business limits leave for new software" }, {
    of: proposed([{ record: Constraints }, { record: Budget }], TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Budget }, TEMPLATE_DRAFT),
    found: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20802, name: "Determine IT component integration requirements"
// APQC PCF 8.0, element 20802, definition: "Determining the requirements to integrate IT components such as hardware, software, database, telecommunication, and network."
// Ours, printed from the slots below, name: "Write each requirement of a link between two systems"
// Ours, printed from the slots below, definition: "Write each requirement of a link between two systems, so that whoever makes a link between two systems, and whoever checks it, mean the same thing by done. What must hold is stated by the connection record. Where it comes from is stated by the requirement record and the venture data model record. What must meet it is stated by the configuration item record and the connection record. By when it must hold is stated by the requirement record. That it holds is shown by information health, which activity 8.4.4.1 computes. It is changed or dropped only by the decision rights record. It starts when a solution is designed or a solution is changed. It reads the requirement, configuration item, venture data model and connection records. It is held to the decision rights record. The IT agent performs it. It writes the connection record."
export const e8_5_3_3: Element = {
  id: "8.5.3.3", level: 4, parent: E8_5_3,
  pcf_id: 20802,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.49), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Connection, words: "a link between two systems" }, {
    must_hold: proposed({ record: Connection }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Requirement }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20803, name: "Identify opportunities for IT component reuse"
// APQC PCF 8.0, element 20803, definition: "Identification of opportunities for reusing IT components so that they can be cost-effective and efficient."
// Ours, printed from the slots below, name: "Find each idea for reusing software the business already has"
// Ours, printed from the slots below, definition: "Find each idea for reusing software the business already has, so that a good idea for reusing software the business already has is not lost, and a weak one is dropped early. The thing itself is stated by the configuration item record and the connection record. Who had it is stated by nothing, because no record says who first saw that a part could be used again. The need it would meet is stated by the requirement record. What it could be worth is stated by nothing, because nothing works out what using a part again would save. The cheapest way to find out is stated by nothing, because no record holds a small trial of using a part again. Whether it is taken up, kept or dropped is stated by the solution architecture decision. It starts when the connection record is written. It reads the configuration item, connection and requirement records. It is held to the decision rights record. The IT agent performs it. It records the solution architecture decision."
export const e8_5_3_4: Element = {
  id: "8.5.3.4", level: 4, parent: E8_5_3,
  pcf_id: 20803,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: ConfigurationItem, words: "reusing software the business already has" }, {
    what: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    from: proposed({ none: "no record says who first saw that a part could be used again" }, TEMPLATE_DRAFT),
    need: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    worth: proposed({ none: "nothing works out what using a part again would save" }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record holds a small trial of using a part again" }, TEMPLATE_DRAFT),
    fate: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20804, name: "Promote adoption of existing service/solution architecture"
// APQC PCF 8.0, element 20804, definition: "Encouraging acceptance of existing IT service/solution architecture in the organization."
// Ours, printed from the slots below, name: "Spread the communication about the software design already in place"
// Ours, printed from the slots below, definition: "Spread the communication about the software design already in place, so that the people the software design already in place matters to know what they need to know, in time to use it. Whom it is for is stated by the instruction file record. What it says is stated by the architecture principle record and the solution architecture decision. In whose name it is sent is stated by nothing, because no record says in whose name the present design is recommended. Where and when it reaches them is stated by the instruction file record. What it changed is seen from architecture conformance, which activity 8.5.3.7 computes. It goes out only once approved by the decision rights record. It starts when a solution is designed or a solution is changed. It reads the architecture principle, configuration item and product records. It is held to the decision rights record. The IT agent performs it. It records the solution architecture decision."
export const e8_5_3_5: Element = {
  id: "8.5.3.5", level: 4, parent: E8_5_3,
  pcf_id: 20804,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("spread", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ArchitecturePrinciple, words: "the software design already in place" }, {
    audience: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    message: proposed([{ record: ArchitecturePrinciple }, { decision: SolutionArchitectureDecision }], TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name the present design is recommended" }, TEMPLATE_DRAFT),
    channel: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    effect: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20805, name: "Develop and maintain service/solution architectures"
// APQC PCF 8.0, element 20805, definition: "Creating and maintaining a services and solutions architecture over a network that can be revised as needed or even eliminated in case of inefficiencies."
// Ours, printed from the slots below, name: "Draw up the design of the main structure of each software solution"
// Ours, printed from the slots below, definition: "Draw up the design of the main structure of each software solution, so that whoever makes the main structure of each software solution knows what to make, and it does what it is for once made. What it must do is stated by the product record and the requirement record. Its parts, and how they fit, are stated by the solution architecture decision and the venture data model record. How it behaves in use is stated by the solution architecture decision. What it must stay within is stated by the architecture principle record, the constraints record and the budget record. Why this was chosen is stated by the solution architecture decision. That it works is shown by architecture conformance, which activity 8.5.3.7 computes. It is approved only by the decision rights record. It starts when a solution is designed or a solution is changed. It reads the architecture principle, constraints, product, requirement, budget and venture data model records. It is held to the decision rights record. The founder performs it. It records the solution architecture decision."
export const e8_5_3_6: Element = {
  id: "8.5.3.6", level: 4, parent: E8_5_3,
  pcf_id: 20805,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: SolutionArchitectureDecision, words: "the main structure of each software solution" }, {
    does: proposed([{ record: Product }, { record: Requirement }], TEMPLATE_DRAFT),
    made_of: proposed([{ decision: SolutionArchitectureDecision }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    behaves: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }, { record: Budget }], TEMPLATE_DRAFT),
    why: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20806, name: "Assess IT service/solution architecture conformance"
// APQC PCF 8.0, element 20806, definition: "Assessing functional compliance of the IT service/solution architecture. Safeguard compliance with guidelines for the architecture."
// Ours, printed from the slots below, name: "Carry out the assessment of the match between software as built and software as designed"
// Ours, printed from the slots below, definition: "Carry out the assessment of the match between software as built and software as designed, so that whether the match between software as built and software as designed is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record and the instruction file record. It is held against the architecture principle record and the solution architecture decision. The evidence is stated by the configuration item record. What was found is stated by architecture conformance, which activity 8.5.3.7 computes. Who judges is stated by the activity assignments record. What is done about it is stated by a policy exception request that activity 8.5.3.8 raises. It starts when the solution architecture decision is taken. It reads the architecture principle, configuration item, instruction file and solution architecture records. It is held to the decision rights record. The IT agent performs it. It writes the instruction file record. It computes architecture conformance."
export const e8_5_3_7: Element = {
  id: "8.5.3.7", level: 4, parent: E8_5_3,
  pcf_id: 20806,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.52), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ArchitecturePrinciple, words: "the match between software as built and software as designed" }, {
    of: proposed([{ record: ConfigurationItem }, { record: InstructionFile }], TEMPLATE_DRAFT),
    against: proposed([{ record: ArchitecturePrinciple }, { decision: SolutionArchitectureDecision }], TEMPLATE_DRAFT),
    evidence: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    found: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: PolicyExceptionRequest, raised_by: E8_5_3_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InstructionFile, type: "stored", place: "inside" },
    { record: ArchitectureConformance, type: "computed", place: "inside", by: ArchitectureConformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: SolutionArchitectureDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20807, name: "Manage architectural exceptions"
// APQC PCF 8.0, element 20807, definition: "Identifying and resolving any architectural exceptions. Address the internal inquiries related to architecture that cannot be addressed immediately. Research inquiries that require the need of exceptional methods."
// Ours, printed from the slots below, name: "Answer each request for leave to depart from a software design rule"
// Ours, printed from the slots below, definition: "Answer each request for leave to depart from a software design rule, so that whoever asks for leave to depart from a software design rule gets a fair answer in time. Who asks is stated by the policy exception record. What is asked is stated by a policy exception request that activity 8.5.3.8 raises. What entitles them to it is stated by the policy exception record. Who may answer it is stated by the policy exception record and the decision rights record. By when it is answered is stated by nothing, because a request to depart from a rule says when the leave ends, and not when it is answered. The answer, and why, is stated by the policy exception record. It starts when the architecture conformance record is written. It reads the architecture principle and architecture conformance records. It is held to the decision rights record. The IT agent performs it. It raises a policy exception request."
export const e8_5_3_8: Element = {
  id: "8.5.3.8", level: 4, parent: E8_5_3,
  pcf_id: 20807,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: PolicyException, words: "leave to depart from a software design rule" }, {
    asker: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    asked: proposed({ request: PolicyExceptionRequest, raised_by: E8_5_3_8 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    answered_by: proposed([{ record: PolicyException }, { record: DecisionRights }], TEMPLATE_DRAFT),
    due: proposed({ none: "a request to depart from a rule says when the leave ends, and not when it is answered" }, TEMPLATE_DRAFT),
    answer: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PolicyExceptionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ArchitectureConformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
