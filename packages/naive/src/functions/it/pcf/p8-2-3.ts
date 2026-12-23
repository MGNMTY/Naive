// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_2, E8_2_3, E8_2_3_2, E8_2_5, E8_3_8, E8_5_3_7, E8_5_5, E8_6_2, E8_6_5, E8_7_7 } from "./handles.ts";
import { E10_2_4, E10_3_2, E10_3_3 } from "../../assets/pcf/handles.ts";
import { E13_6_4 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DesignTemplate, Governance, KnowledgeTemplate, PolicyTemplate } from "../../metamodel/head-nouns.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ArchitectureConformanceComputation = owed("architecture-conformance", "computation", "a computation with no module yet");
const TechnologyAssessment = owed("technology-assessment", "record-type", "the function views name it; its schema is not built");
const PolicyExceptionRequest = owed("policy-exception", "request", "a request kind with no module yet", "policy exception");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ArchitectureExceptionRequested = owed("architecture-exception-requested", "trigger", "a request with no module yet", "a design asks for an exception to the architecture principles");
const TechnologyStrategyDecided = owed("technology-strategy-decided", "trigger", "an event with no module yet", "a technology strategy is decided");

// APQC PCF 8.0, element 20668, name: "Define and maintain enterprise architecture"
// APQC PCF 8.0, element 20668, definition: "Outlining and maintaining the organization's IT architecture. Establish the IT architecture definition and framework. Ensure the relevance of IT. Create and confirm the approach for IT maintenance. Create rules and regulations to guide IT architecture. Authenticate and finalize all IT related research and innovation that takes place within the organization."
// Ours, printed from the slots below, name: "Set and keep the design of the business's systems as a whole"
// Ours, printed from the slots below, definition: "Set and keep the design of the business's systems as a whole, so that whoever makes the business's systems as a whole knows what to make, and it does what it is for once made. What it must do is stated by the goal record and the service record. Its parts, and how they fit, are stated by the configuration item record, the connection record and the venture data model record. How it behaves in use is stated by the service record. What it must stay within is stated by the architecture principle record and the constraints record. Why this was chosen is stated by the architecture principle record. That it works is shown by architecture conformance, which activity 8.5.3.7 computes. It is approved only by the decision rights record. It starts when a technology strategy is decided or a design asks for an exception to the architecture principles. It reads the constraints, venture data model, configuration item and connection records. It is held to the decision rights record. The IT agent performs it. It writes the architecture principle record. It raises a policy exception request."
export const e8_2_3: Element = {
  id: "8.2.3", level: 3, parent: E8_2,
  pcf_id: 20668,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("set and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ArchitecturePrinciple, words: "the business's systems as a whole" }, {
    does: proposed([{ record: Goal }, { record: Service }], TEMPLATE_DRAFT),
    made_of: proposed([{ record: ConfigurationItem }, { record: Connection }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    behaves: proposed({ record: Service }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ArchitecturePrinciple, type: "stored", place: "inside" },
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TechnologyStrategyDecided },
    { kind: "request", ref: ArchitectureExceptionRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to guide IT architecture", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: proposed([{"to":E8_5_5,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E10_3_2,"kind":"control"},{"to":E12_4_4,"kind":"control"},{"to":E13_6_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20670, name: "Create and publish enterprise architecture principles"
// APQC PCF 8.0, element 20670, definition: "Creating and publishing high level statements of the fundamental values (principles) based on the organization's objectives that guide Information Technology decision-making and activities, and are the foundation for enterprise architecture."
// Ours, printed from the slots below, name: "Write and publish the policy on building the business's systems"
// Ours, printed from the slots below, definition: "Write and publish the policy on building the business's systems, so that every case of building the business's systems is decided the same way, without asking each time. The rules are stated by the architecture principle record. Whom and what they bind is stated by the architecture principle record. The figures it fixes are stated by nothing, because a principle sets no figure. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from architecture conformance, which activity 8.5.3.7 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the principle record has no date to read it again. It starts when a technology strategy is decided or a design asks for an exception to the architecture principles. It reads the architecture principle, constraints and venture data model records. It is held to the decision rights record. The founder performs it. It writes the architecture principle record."
export const e8_2_3_1: Element = {
  id: "8.2.3.1", level: 4, parent: E8_2_3,
  pcf_id: 20670,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write and publish", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: ArchitecturePrinciple, words: "building the business's systems" }, {
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    binds: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    limits: proposed({ none: "a principle sets no figure" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the principle record has no date to read it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ArchitecturePrinciple, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20671, name: "Establish and operate enterprise architecture governance"
// APQC PCF 8.0, element 20671, definition: "Establishing and operating a structure by which an enterprise defines appropriate strategies and ensures development alignment with those strategies. Create and establish the rules, regulations, policies, and standards that will govern the individual components of the IT architecture, as well as the architecture in its entirety."
// Ours, printed from the slots below, name: "Run the governance of departures from the rules for building systems"
// Ours, printed from the slots below, definition: "Run the governance of departures from the rules for building systems, so that decisions about departures from the rules for building systems are made by the right party, under known rules, and can be checked and changed. The decisions it governs are a policy exception request that activity 8.2.3.2 raises. Who holds each decision is stated by the decision rights record. Each decision is held to the architecture principle record. Whether the rules are kept is seen from architecture conformance, which activity 8.5.3.7 computes. A broken rule is answered by a policy exception request that activity 8.2.3.2 raises. The governance itself changes only by the decision rights record. It starts when the architecture principle record is written. It reads the architecture principle, configuration item and connection records. It is held to the decision rights record. The IT agent performs it. It raises a policy exception request."
export const e8_2_3_2: Element = {
  id: "8.2.3.2", level: 4, parent: E8_2_3,
  pcf_id: 20671,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: ArchitecturePrinciple, words: "departures from the rules for building systems" }, {
    decisions: proposed({ request: PolicyExceptionRequest, raised_by: E8_2_3_2 }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    watching: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    remedy: proposed({ request: PolicyExceptionRequest, raised_by: E8_2_3_2 }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PolicyExceptionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20672, name: "Research technologies to innovate IT services and solutions"
// APQC PCF 8.0, element 20672, definition: "Systematically investigating and studying materials and sources relevant to the IT function. Reach meaningful insights and conclusions in the form of new ideas and innovation for delivering IT services and solutions."
// Ours, printed from the slots below, name: "Build up the knowledge about technologies that could make IT services better"
// Ours, printed from the slots below, definition: "Build up the knowledge about technologies that could make IT services better, so that what was learned about technologies that could make IT services better is used by those who were not there. What was learned is stated by the technology assessment record and the architecture principle record. That it is so is shown by the technology assessment record. When it applies is stated by the architecture principle record. Who knows it is stated by nothing, because no record says who did the research. Others find it through the architecture principle record. When it stops being true is stated by nothing, because no record says when a finding about a technology is out of date. It starts when a technology strategy is decided or a design asks for an exception to the architecture principles. It reads the architecture principle, connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the architecture principle record."
export const e8_2_3_3: Element = {
  id: "8.2.3.3", level: 4, parent: E8_2_3,
  pcf_id: 20672,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("build up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: ArchitecturePrinciple, words: "technologies that could make IT services better" }, {
    learned: proposed([{ record: TechnologyAssessment }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    shown_by: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
    applies: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    holder: proposed({ none: "no record says who did the research" }, TEMPLATE_DRAFT),
    reached: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a finding about a technology is out of date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ArchitecturePrinciple, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20673, name: "Provide input to definition and prioritization of IT projects"
// APQC PCF 8.0, element 20673, definition: "Analyze the value driven through IT projects and redefine and/or reprioritize. Evaluate planning, organizing, and implementation of IT projects based on research outcomes and business objectives."
// Ours, printed from the slots below, name: "Give the assessment of the fit between each IT project and the way systems are built"
// Ours, printed from the slots below, definition: "Give the assessment of the fit between each IT project and the way systems are built, so that whether the fit between each IT project and the way systems are built is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record. It is held against the architecture principle record. The evidence is stated by the configuration item record and the connection record. What was found is stated by nothing, because the finding is handed to whoever ranks the projects and no record keeps it. Who judges is stated by the decision rights record. What is done about it is stated by the project record. It starts when the architecture principle record is written. It reads the architecture principle, configuration item and connection records. It is held to the decision rights record. The IT agent performs it."
export const e8_2_3_4: Element = {
  id: "8.2.3.4", level: 4, parent: E8_2_3,
  pcf_id: 20673,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the fit between each IT project and the way systems are built" }, {
    of: proposed({ record: Project }, TEMPLATE_DRAFT),
    against: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ none: "the finding is handed to whoever ranks the projects and no record keeps it" }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("it gives evidence to the evaluation of proposed IT investment projects in Manage IT portfolio strategy, and makes neither a principle nor an exception request"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
