// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8, E8_4, E8_4_2, E8_4_4_1 } from "./handles.ts";
import { E13_8_4 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, DesignTemplate, InformationTemplate, RequirementTemplate, RoleTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InformationHealthComputation = owed("information-health", "computation", "a computation with no module yet");
const RetirementIsOneWayControl = owed("retirement-is-one-way", "control", "a rule the function views name, with no module yet", "rule that retiring cannot be undone without an override and a reason");
const DataObjectivesAndGovernanceDecision = owed("data-objectives-and-governance", "decision", "a decision kind with no module yet", "data objectives and governance");
const SystemOfRecord = owed("system-of-record", "record-type", "the function views name it; its schema is not built");
const SystemOfRecordRecommendation = owed("system-of-record-recommendation", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ConnectionAdded = owed("connection-added", "trigger", "an event with no module yet", "a connection is added");
const OnboardingAskedAboutOtherSystems = owed("onboarding-asked-about-other-systems", "trigger", "a request with no module yet", "onboarding asks whether the business runs on other systems");
const RecordTypeMoveRequested = owed("record-type-move-requested", "trigger", "a request with no module yet", "a person asks to move a record type");

// APQC PCF 8.0, element 20770, name: "Define and maintain business information architecture"
// APQC PCF 8.0, element 20770, definition: "Creating strategies to manage the organization's information and content. Outline the architecture for information collection and communication. Administer information resources, data management and content."
// Ours, printed from the slots below, name: "Keep the design of the business's whole store of information"
// Ours, printed from the slots below, definition: "Keep the design of the business's whole store of information, so that whoever makes the business's whole store of information knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the venture data model record and the system of record. How it behaves in use is stated by the system of record and the connection record. What it must stay within is stated by the data objectives and governance decision. Why this was chosen is stated by the system of record recommendation record. That it works is shown by information health, which activity 8.4.4.1 computes. It is approved only by the decision rights record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the connection, goal, product, requirement and system of record recommendation records. It is held to the decision rights record and the rule that retiring cannot be undone without an override and a reason. The IT agent performs it. It writes the system of record and venture data model records."
export const e8_4_2: Element = {
  id: "8.4.2", level: 3, parent: E8_4,
  pcf_id: 20770,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: SystemOfRecord, words: "the business's whole store of information" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: VentureDataModel }, { record: SystemOfRecord }], TEMPLATE_DRAFT),
    behaves: proposed([{ record: SystemOfRecord }, { record: Connection }], TEMPLATE_DRAFT),
    limits: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    why: proposed({ record: SystemOfRecordRecommendation }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SystemOfRecord, type: "stored", place: "inside" },
    { record: VentureDataModel, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: SystemOfRecordRecommendation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: RetirementIsOneWayControl, source: E8 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: OnboardingAskedAboutOtherSystems },
    { kind: "event", ref: ConnectionAdded },
    { kind: "request", ref: RecordTypeMoveRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage the organization 's information and content", DEFINITION_CUE, 0.91),
  arrows: proposed([{"to":E13_8_4,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 20771, name: "Determine enterprise business information requirements"
// APQC PCF 8.0, element 20771, definition: "Determining strategies to manage the enterprise wide flow of business information and content. Outline the required architecture for information resources."
// Ours, printed from the slots below, name: "List each requirement of the information the business has to hold"
// Ours, printed from the slots below, definition: "List each requirement of the information the business has to hold, so that whoever makes the information the business has to hold, and whoever checks it, mean the same thing by done. What must hold is stated by the venture data model record. Where it comes from is stated by the goal record, the product record and the requirement record. What must meet it is stated by the venture data model record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the requirement record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the goal, product and requirement records. It is held to the decision rights record and the rule that retiring cannot be undone without an override and a reason. The IT agent performs it. It writes the venture data model record."
export const e8_4_2_1: Element = {
  id: "8.4.2.1", level: 4, parent: E8_4_2,
  pcf_id: 20771,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("list", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "the information the business has to hold" }, {
    must_hold: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: Product }, { record: Requirement }], TEMPLATE_DRAFT),
    met_by: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: VentureDataModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage the enterprise wide flow of business information and content", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20772, name: "Define enterprise data models"
// APQC PCF 8.0, element 20772, definition: "Define different ways of representation, usage, and identification of data with independent or interdependent sources across the organization."
// Ours, printed from the slots below, name: "Draw the design of each kind of record the business keeps"
// Ours, printed from the slots below, definition: "Draw the design of each kind of record the business keeps, so that whoever makes each kind of record the business keeps knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the venture data model record. How it behaves in use is stated by the venture data model record. What it must stay within is stated by the venture data model record. Why this was chosen is stated by nothing, because the data model says what each kind of record means, and not why it was shaped that way. That it works is shown by nothing, because no check shows yet that the data model fits what the business stores. It is approved only by the decision rights record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the product, requirement and venture data model records. It is held to the decision rights record and the rule that retiring cannot be undone without an override and a reason. The IT agent performs it. It writes the venture data model record."
export const e8_4_2_2: Element = {
  id: "8.4.2.2", level: 4, parent: E8_4_2,
  pcf_id: 20772,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("draw", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: VentureDataModel, words: "each kind of record the business keeps" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    behaves: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    limits: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    why: proposed({ none: "the data model says what each kind of record means, and not why it was shaped that way" }, TEMPLATE_DRAFT),
    shown_by: proposed({ none: "no check shows yet that the data model fits what the business stores" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: VentureDataModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20773, name: "Identify and understand external data sources"
// APQC PCF 8.0, element 20773, definition: "Identifying and understanding external sources of data in relevance of reliability, security, and authenticity."
// Ours, printed from the slots below, name: "Gather the information about each outside source of data"
// Ours, printed from the slots below, definition: "Gather the information about each outside source of data, so that anyone who may see it can rely on what is on record about each outside source of data. What it says is stated by the connection record. Where it comes from is stated by the system of record recommendation record. What it is used for is stated by the system of record. That it is right is shown by information health, which activity 8.4.4.1 computes. Who may see and change it is stated by the connection record. How long it is kept is stated by the connection record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the connection, system of record recommendation and system of record records. It is held to the decision rights record. The founder performs it. It writes the system of record record."
export const e8_4_2_3: Element = {
  id: "8.4.2.3", level: 4, parent: E8_4_2,
  pcf_id: 20773,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Connection, words: "each outside source of data" }, {
    holds: proposed({ record: Connection }, TEMPLATE_DRAFT),
    source: proposed({ record: SystemOfRecordRecommendation }, TEMPLATE_DRAFT),
    used_for: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    correct: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    access: proposed({ record: Connection }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SystemOfRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: SystemOfRecordRecommendation, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20774, name: "Establish data ownership and stewardship responsibilities"
// APQC PCF 8.0, element 20774, definition: "Establishing entities responsible for data accuracy, integrity, and timeliness that can authorize or deny access to certain data. Develop data utilizing governance processes to ensure fitness of data elements."
// Ours, printed from the slots below, name: "Fill each role in looking after the business's records"
// Ours, printed from the slots below, definition: "Fill each role in looking after the business's records, so that every part of looking after the business's records has one holder who knows it is theirs. What its holder answers for is stated by the system of record. What its holder may decide is stated by the decision rights record. What its holder must be able to do is stated by nothing, because no record says what a person who looks after records must be able to do. Who holds it is stated by the system of record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record names who stands in for a person who looks after records. It starts when the venture data model record is written. It reads the venture data model and system of record records. It is held to the decision rights record. The founder performs it. It writes the system of record record."
export const e8_4_2_4: Element = {
  id: "8.4.2.4", level: 4, parent: E8_4_2,
  pcf_id: 20774,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("fill", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: SystemOfRecord, words: "looking after the business's records" }, {
    does: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    may: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    needs: proposed({ none: "no record says what a person who looks after records must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a person who looks after records" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SystemOfRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VentureDataModel, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure fitness of data elements", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20775, name: "Maintain and evolve enterprise data and information architecture"
// APQC PCF 8.0, element 20775, definition: "Creating and maintaining the process of designing, creating, deploying, and managing strategies to maintain enterprise data and information architecture."
// Ours, printed from the slots below, name: "Carry out each change to where a kind of record is kept"
// Ours, printed from the slots below, definition: "Carry out each change to where a kind of record is kept, so that where a kind of record is kept is altered on purpose, and what depended on the old way still works. What is altered is stated by the system of record. Why it is made is stated by the system of record recommendation record. Whom and what it touches is stated by the connection record and the system of record. What could go wrong is stated by the connection record. How it is undone is stated by the system of record. It is approved only by the decision rights record. That it took hold is shown by the system of record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the connection, system of record recommendation and system of record records. It is held to the decision rights record and the rule that retiring cannot be undone without an override and a reason. The founder performs it. It writes the system of record record."
export const e8_4_2_5: Element = {
  id: "8.4.2.5", level: 4, parent: E8_4_2,
  pcf_id: 20775,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.32), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: SystemOfRecord, words: "where a kind of record is kept" }, {
    from_to: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    reason: proposed({ record: SystemOfRecordRecommendation }, TEMPLATE_DRAFT),
    touches: proposed([{ record: Connection }, { record: SystemOfRecord }], TEMPLATE_DRAFT),
    risk: proposed({ record: Connection }, TEMPLATE_DRAFT),
    back: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SystemOfRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: SystemOfRecordRecommendation, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_4_2 },
    { ref: RetirementIsOneWayControl, source: E8_4_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to maintain enterprise data and information architecture", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
