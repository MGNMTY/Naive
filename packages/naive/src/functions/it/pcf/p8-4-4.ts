// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_4, E8_4_4, E8_4_4_1, E8_4_4_2, E8_4_4_3 } from "./handles.ts";
import { E13_6_4, E13_6_5, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AccessRight, AssessmentTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { SigningKey } from "../../../records/types/signing-key.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TraceSpan } from "../../../records/types/trace-span.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InformationHealthComputation = owed("information-health", "computation", "a computation with no module yet");
const InformationHealth = owed("information-health", "record-type", "a derived record type with no module yet");
const SystemOfRecord = owed("system-of-record", "record-type", "the function views name it; its schema is not built");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ConnectionFailed = owed("connection-failed", "trigger", "an event with no module yet", "a connection fails");
const SyncCadencePassed = owed("sync-cadence-passed", "trigger", "a schedule with no module yet", "a sync cadence passes");

// APQC PCF 8.0, element 20779, name: "Manage business information"
// APQC PCF 8.0, element 20779, definition: "Creating strategies to administer information and content. Understand the needs of the organization for information and content management. Realize the role of IT services for implementing the overall business strategy. Assess the implications of new technologies for managing information and content. Identify and prioritize the most effective and efficient actions for managing information and content."
// Ours, printed from the slots below, name: "Run the system for business information in daily use"
// Ours, printed from the slots below, definition: "Run the system for business information in daily use, so that those who rely on business information in daily use can count on it to work, and know what happens when it does not. What it does for its users is stated by the system of record. What it is made of is stated by the system of record and the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the permission record. How well it is working is seen from information health, which activity 8.4.4.1 computes. What happens when it fails is stated by the connection record. Who answers for it is stated by the system of record. It starts when a sync cadence passes or a connection fails. It reads the system of record, connection and permission records. The IT agent performs it. It computes information health."
export const e8_4_4: Element = {
  id: "8.4.4", level: 3, parent: E8_4,
  pcf_id: 20779,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: SystemOfRecord, words: "business information in daily use" }, {
    does: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    parts: proposed([{ record: SystemOfRecord }, { record: Connection }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Permission }, TEMPLATE_DRAFT),
    state: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SystemOfRecord, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: SyncCadencePassed },
    { kind: "event", ref: ConnectionFailed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_7,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E2_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20780, name: "Monitor and control business information"
// APQC PCF 8.0, element 20780, definition: "Defining the rules, diction, and logic that make up the framework of the organization's information architecture. Monitoring and controlling information attributes that flow through the IT framework."
// Ours, printed from the slots below, name: "Keep up the assessment of the freshness of business information"
// Ours, printed from the slots below, definition: "Keep up the assessment of the freshness of business information, so that whether the freshness of business information is good enough is known from evidence, and something is done about it. What is looked at is stated by the system of record. It is held against the connection record. The evidence is stated by the connection record. What was found is stated by information health, which activity 8.4.4.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the connection record. It starts when a sync cadence passes or a connection fails. It reads the system of record and connection records. The IT agent performs it. It computes information health."
export const e8_4_4_1: Element = {
  id: "8.4.4.1", level: 4, parent: E8_4_4,
  pcf_id: 20780,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SystemOfRecord, words: "the freshness of business information" }, {
    of: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    against: proposed({ record: Connection }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Connection }, TEMPLATE_DRAFT),
    found: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SystemOfRecord, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20781, name: "Maintain business information feeds and repositories"
// APQC PCF 8.0, element 20781, definition: "Maintain information feedstock along with IT hardware and software needed for storage, access, and retrieval of business information."
// Ours, printed from the slots below, name: "Maintain the system for bringing outside data in and storing it"
// Ours, printed from the slots below, definition: "Maintain the system for bringing outside data in and storing it, so that those who rely on bringing outside data in and storing it can count on it to work, and know what happens when it does not. What it does for its users is stated by the connection record. What it is made of is stated by the connection record and the system of record. What it is connected to is stated by the connection record. Who uses it is stated by the permission record. How well it is working is seen from information health, which activity 8.4.4.2 computes. What happens when it fails is stated by the connection record. Who answers for it is stated by the system of record. It starts when a sync cadence passes or a connection fails. It reads the connection and system of record records. The IT agent performs it. It computes information health."
export const e8_4_4_2: Element = {
  id: "8.4.4.2", level: 4, parent: E8_4_4,
  pcf_id: 20781,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "bringing outside data in and storing it" }, {
    does: proposed({ record: Connection }, TEMPLATE_DRAFT),
    parts: proposed([{ record: Connection }, { record: SystemOfRecord }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Permission }, TEMPLATE_DRAFT),
    state: proposed({ computed: InformationHealthComputation, from: E8_4_4_2 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20782, name: "Perform internal usage audits"
// APQC PCF 8.0, element 20782, definition: "Verification of information access and usage through regular reports on organizational performance."
// Ours, printed from the slots below, name: "Carry out the assessment of the use that people and agents make of business information"
// Ours, printed from the slots below, definition: "Carry out the assessment of the use that people and agents make of business information, so that whether the use that people and agents make of business information is good enough is known from evidence, and something is done about it. What is looked at is stated by the system of record. It is held against the permission record. The evidence is stated by the trace span record. What was found is stated by information health, which activity 8.4.4.3 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the permission record. It starts when a sync cadence passes or a connection fails. It reads the permission and system of record records. The IT agent performs it. It computes information health."
export const e8_4_4_3: Element = {
  id: "8.4.4.3", level: 4, parent: E8_4_4,
  pcf_id: 20782,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Permission, words: "the use that people and agents make of business information" }, {
    of: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    against: proposed({ record: Permission }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TraceSpan }, TEMPLATE_DRAFT),
    found: proposed({ computed: InformationHealthComputation, from: E8_4_4_3 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Permission, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20783, name: "Implement and administer business information access"
// APQC PCF 8.0, element 20783, definition: "Implement and manage the process for accessing information including issues related to copyright, open source, privacy, and security."
// Ours, printed from the slots below, name: "Manage the access rights to business information"
// Ours, printed from the slots below, definition: "Manage the access rights to business information, so that only those who need business information can reach it, and only while they need it. Who holds it is stated by the permission record. What they may do is stated by the permission record. What they need it for is stated by the team plan record. They prove who they are by the signing key record. It is granted only by the delegation record and the decision rights record. When it ends is stated by the delegation record. It starts when a sync cadence passes or a connection fails. It reads the permission record. The IT agent performs it. It computes information health."
export const e8_4_4_4: Element = {
  id: "8.4.4.4", level: 4, parent: E8_4_4,
  pcf_id: 20783,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AccessRight, { of: Permission, words: "business information" }, {
    who: proposed({ record: Permission }, TEMPLATE_DRAFT),
    may: proposed({ record: Permission }, TEMPLATE_DRAFT),
    because: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    proved: proposed({ record: SigningKey }, TEMPLATE_DRAFT),
    granted_by: proposed([{ record: Delegation }, { record: DecisionRights }], TEMPLATE_DRAFT),
    ends: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Permission, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
