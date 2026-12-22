// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_3, E8_3_8, E8_3_8_4, E8_3_8_5, E8_3_8_8 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AccessRight, AssessmentTemplate, ControlTemplate, InformationTemplate, IssueTemplate, PolicyTemplate, RequestTemplate, RequirementTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { SigningKey } from "../../../records/types/signing-key.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AccessReviewComputation = owed("access-review", "computation", "a computation with no module yet");
const AccessReview = owed("access-review", "record-type", "a derived record type with no module yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const AccessRequested = owed("access-requested", "trigger", "a request with no module yet", "a service request asks for access");
const PersonChanged = owed("person-changed", "trigger", "an event with no module yet", "a person changes");
const PersonJoined = owed("person-joined", "trigger", "an event with no module yet", "a person joins");
const PersonLeft = owed("person-left", "trigger", "an event with no module yet", "a person leaves");
const QuarterlyReviewDue = owed("quarterly-review-due", "trigger", "a schedule with no module yet", "the quarterly review falls due");
const RoleAdded = owed("role-added", "trigger", "an event with no module yet", "a role is added");
const RoleChanged = owed("role-changed", "trigger", "an event with no module yet", "a role changes");
const RoleRemoved = owed("role-removed", "trigger", "an event with no module yet", "a role is removed");

// APQC PCF 8.0, element 20756, name: "Manage IT user identity and authorization"
// APQC PCF 8.0, element 20756, definition: "The process of identifying, authenticating, and authorizing IT users to have access to applications, systems, IT components, or networks by associating user rights and restrictions with established identities."
// Ours, printed from the slots below, name: "Manage the access rights to each company system"
// Ours, printed from the slots below, definition: "Manage the access rights to each company system, so that only those who need each company system can reach it, and only while they need it. Who holds it is stated by the permission record and the people record. What they may do is stated by the permission record. What they need it for is stated by the team plan record. They prove who they are by the signing key record. It is granted only by the delegation record and the decision rights record. When it ends is stated by the delegation record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people, team plan, connection and service request records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission and incident records. It computes access review."
export const e8_3_8: Element = {
  id: "8.3.8", level: 3, parent: E8_3,
  pcf_id: 20756,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AccessRight, { of: Permission, words: "each company system" }, {
    who: proposed([{ record: Permission }, { record: People }], TEMPLATE_DRAFT),
    may: proposed({ record: Permission }, TEMPLATE_DRAFT),
    because: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    proved: proposed({ record: SigningKey }, TEMPLATE_DRAFT),
    granted_by: proposed([{ record: Delegation }, { record: DecisionRights }], TEMPLATE_DRAFT),
    ends: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Permission, type: "stored", place: "inside" },
    { record: Incident, type: "stored", place: "inside" },
    { record: AccessReview, type: "computed", place: "inside", by: AccessReviewComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PersonJoined },
    { kind: "event", ref: PersonChanged },
    { kind: "event", ref: PersonLeft },
    { kind: "event", ref: RoleAdded },
    { kind: "event", ref: RoleChanged },
    { kind: "event", ref: RoleRemoved },
    { kind: "request", ref: AccessRequested },
    { kind: "schedule", ref: QuarterlyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to have access to applications , systems , IT components , or networks by associating user rights and restrictions with established identities", DEFINITION_CUE, 0.79),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20757, name: "Support integration of identity and authorization policies"
// APQC PCF 8.0, element 20757, definition: "Create and implement policies that integrate authorization policies with authorized profiles of users meant to access network resources."
// Ours, printed from the slots below, name: "Apply the policy on who may use which system"
// Ours, printed from the slots below, definition: "Apply the policy on who may use which system, so that every case of who may use which system is decided the same way, without asking each time. The rules are stated by the delegation record and the permission record. Whom and what they bind is stated by the permission record. The figures it fixes are stated by the delegation record. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from access review, which activity 8.3.8.5 computes. It is approved, and changed, only by the delegation record. When it is read again is stated by nothing, because no date is set to read the access rules again. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the team plan and connection records. It is held to the delegation record. The IT agent performs it. It writes the permission record."
export const e8_3_8_1: Element = {
  id: "8.3.8.1", level: 4, parent: E8_3_8,
  pcf_id: 20757,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("apply", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Delegation, words: "who may use which system" }, {
    rules: proposed([{ record: Delegation }, { record: Permission }], TEMPLATE_DRAFT),
    binds: proposed({ record: Permission }, TEMPLATE_DRAFT),
    limits: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ computed: AccessReviewComputation, from: E8_3_8_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    review: proposed({ none: "no date is set to read the access rules again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E8_3_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20758, name: "Manage IT user directory"
// APQC PCF 8.0, element 20758, definition: "Managing directory of user profiles and access requirements across different levels in the organization's IT network."
// Ours, printed from the slots below, name: "Keep the information about each person who uses company systems"
// Ours, printed from the slots below, definition: "Keep the information about each person who uses company systems, so that anyone who may see it can rely on what is on record about each person who uses company systems. What it says is stated by the people record. Where it comes from is stated by the people record. What it is used for is stated by the permission record. That it is right is shown by access review, which activity 8.3.8.5 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people and team plan records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission record."
export const e8_3_8_2: Element = {
  id: "8.3.8.2", level: 4, parent: E8_3_8,
  pcf_id: 20758,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: People, words: "each person who uses company systems" }, {
    holds: proposed({ record: People }, TEMPLATE_DRAFT),
    source: proposed({ record: People }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Permission }, TEMPLATE_DRAFT),
    correct: proposed({ computed: AccessReviewComputation, from: E8_3_8_5 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20759, name: "Manage IT user authorization"
// APQC PCF 8.0, element 20759, definition: "Managing the process of authorizing IT users to access applications, systems, IT components, or networks by associating user rights."
// Ours, printed from the slots below, name: "Answer each request for access to a company system"
// Ours, printed from the slots below, definition: "Answer each request for access to a company system, so that whoever asks for access to a company system gets a fair answer in time. Who asks is stated by the service request record. What is asked is stated by the service request record. What entitles them to it is stated by the team plan record and the delegation record. Who may answer it is stated by the delegation record and the decision rights record. By when it is answered is stated by the service request record. The answer, and why, is stated by the permission record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people, team plan, connection, service request and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission record."
export const e8_3_8_3: Element = {
  id: "8.3.8.3", level: 4, parent: E8_3_8,
  pcf_id: 20759,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "access to a company system" }, {
    asker: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: TeamPlan }, { record: Delegation }], TEMPLATE_DRAFT),
    answered_by: proposed([{ record: Delegation }, { record: DecisionRights }], TEMPLATE_DRAFT),
    due: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    answer: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Delegation, source: E8_3_8 },
    { ref: DecisionRights, source: E8_3_8 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20760, name: "Manage IT user authentication mechanisms"
// APQC PCF 8.0, element 20760, definition: "Create and manage the process to authenticate IT users from user directory based on the internal policies."
// Ours, printed from the slots below, name: "Manage the controls on signing in to company systems"
// Ours, printed from the slots below, definition: "Manage the controls on signing in to company systems, so that a mistake or a fraud in signing in to company systems is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by nothing, because the permission record has no field yet for how a person must sign in. It is performed by nothing, because sign-in runs on the Naive platform, and no record of the business names what performs it. When it runs is stated by the control record. That it ran is shown by access review, which activity 8.3.8.5 computes. What follows when it fails is stated by the incident record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people, connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission record."
export const e8_3_8_4: Element = {
  id: "8.3.8.4", level: 4, parent: E8_3_8,
  pcf_id: 20760,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ControlTemplate, { of: Permission, words: "signing in to company systems" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ none: "the permission record has no field yet for how a person must sign in" }, TEMPLATE_DRAFT),
    by: proposed({ none: "sign-in runs on the Naive platform, and no record of the business names what performs it" }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: AccessReviewComputation, from: E8_3_8_5 }, TEMPLATE_DRAFT),
    failed: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21691, name: "Implement multi-factor authentication (MFA)"
// APQC PCF 8.0, element 21691, definition: "Adopting MFA to ensure secure user authentication across all systems."
// Ours, printed from the slots below, name: "Add each requirement of a sign-in that asks for a password and a second proof"
// Ours, printed from the slots below, definition: "Add each requirement of a sign-in that asks for a password and a second proof, so that whoever makes a sign-in that asks for a password and a second proof, and whoever checks it, mean the same thing by done. What must hold is stated by nothing, because the permission record has no field yet for how a person must sign in. Where it comes from is stated by the policy record and the control record. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because no record says by when each system must ask for a second proof. That it holds is shown by nothing, because nothing records yet that a second proof was asked for. It is changed or dropped only by the decision rights record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission record."
export const e8_3_8_4_1: Element = {
  id: "8.3.8.4.1", level: 5, parent: E8_3_8_4,
  pcf_id: 21691,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("add", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Permission, words: "a sign-in that asks for a password and a second proof" }, {
    must_hold: proposed({ none: "the permission record has no field yet for how a person must sign in" }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when each system must ask for a second proof" }, TEMPLATE_DRAFT),
    check: proposed({ none: "nothing records yet that a second proof was asked for" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure secure user authentication across all systems", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21692, name: "Implement identity federation and single sign-on (SSO)"
// APQC PCF 8.0, element 21692, definition: "Integrating identity federation and SSO solutions to enhance user experience and security."
// Ours, printed from the slots below, name: "Set up the system for signing in once to reach every company tool"
// Ours, printed from the slots below, definition: "Set up the system for signing in once to reach every company tool, so that those who rely on signing in once to reach every company tool can count on it to work, and know what happens when it does not. What it does for its users is stated by the connection record. What it is made of is stated by the configuration item record. What it is connected to is stated by the connection record. Who uses it is stated by the people record and the permission record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the configuration item record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people, connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission record."
export const e8_3_8_4_2: Element = {
  id: "8.3.8.4.2", level: 5, parent: E8_3_8_4,
  pcf_id: 21692,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "signing in once to reach every company tool" }, {
    does: proposed({ record: Connection }, TEMPLATE_DRAFT),
    parts: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed([{ record: People }, { record: Permission }], TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20761, name: "Audit IT user identity and authorization systems"
// APQC PCF 8.0, element 20761, definition: "Examine the processes responsible for reviewing IT user identity and authorization."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between what each user may do and what their work needs"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between what each user may do and what their work needs, so that whether the fit between what each user may do and what their work needs is good enough is known from evidence, and something is done about it. What is looked at is stated by the permission record. It is held against the delegation record and the team plan record. The evidence is stated by the people record and the permission record. What was found is stated by access review, which activity 8.3.8.5 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the permission record. It starts when the permission record is written. It reads the people, team plan and permission records. It is held to the delegation record. The IT agent performs it. It computes access review."
export const e8_3_8_5: Element = {
  id: "8.3.8.5", level: 4, parent: E8_3_8,
  pcf_id: 20761,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Permission, words: "the fit between what each user may do and what their work needs" }, {
    of: proposed({ record: Permission }, TEMPLATE_DRAFT),
    against: proposed([{ record: Delegation }, { record: TeamPlan }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: Permission }], TEMPLATE_DRAFT),
    found: proposed({ computed: AccessReviewComputation, from: E8_3_8_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AccessReview, type: "computed", place: "inside", by: AccessReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E8_3_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20762, name: "Respond to IT information security and network breaches"
// APQC PCF 8.0, element 20762, definition: "Address any form of unauthorized network breach such as unauthorized access or usage of data, applications, services, networks, and/or devices. Identify the root cause and take corrective measures to resolve the breach."
// Ours, printed from the slots below, name: "Handle each issue with a break-in to company systems or data"
// Ours, printed from the slots below, definition: "Handle each issue with a break-in to company systems or data, so that what has gone wrong with a break-in to company systems or data is put right, and does not come back. What went wrong is stated by the incident record. Whom it harms, and how badly, is stated by the incident record. Why it happened is stated by the incident record and the postmortem record. What puts it right is stated by the incident record. Who answers for it is stated by nothing, because an incident names no one who answers for it. That it is over is shown by the incident record. It starts when the permission record is written. It reads the connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the incident record."
export const e8_3_8_6: Element = {
  id: "8.3.8.6", level: 4, parent: E8_3_8,
  pcf_id: 20762,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Incident, words: "a break-in to company systems or data" }, {
    what: proposed({ record: Incident }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Incident }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Incident }, { record: Postmortem }], TEMPLATE_DRAFT),
    fix: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ none: "an incident names no one who answers for it" }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20763, name: "Conduct penetration testing"
// APQC PCF 8.0, element 20763, definition: "Conduct penetration testing (pen test) through an authorized stimulated attack to identify security weakness in an IT environment by evaluating the system or network with various harmful techniques."
// Ours, printed from the slots below, name: "Carry out the assessment of the strength of company systems against a staged attack"
// Ours, printed from the slots below, definition: "Carry out the assessment of the strength of company systems against a staged attack, so that whether the strength of company systems against a staged attack is good enough is known from evidence, and something is done about it. What is looked at is stated by the connection record and the permission record. It is held against the control record. The evidence is stated by the control test record. What was found is stated by the control test record. Who judges is stated by the control test record. What is done about it is stated by the corrective action record. It starts when the permission record is written. It reads the connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it."
export const e8_3_8_7: Element = {
  id: "8.3.8.7", level: 4, parent: E8_3_8,
  pcf_id: 20763,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ControlTest, words: "the strength of company systems against a staged attack" }, {
    of: proposed([{ record: Connection }, { record: Permission }], TEMPLATE_DRAFT),
    against: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    found: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    by: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design records penetration tests as evidence on controls; no output of this process is a control or a control test"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20764, name: "Audit integration of user identity and authorization systems"
// APQC PCF 8.0, element 20764, definition: "Reviewing the processes responsible for integration of user identity and access authorization in order to confirm that all the required regulations are followed."
// Ours, printed from the slots below, name: "Carry out the assessment of the match between what each connected system can reach and what was permitted"
// Ours, printed from the slots below, definition: "Carry out the assessment of the match between what each connected system can reach and what was permitted, so that whether the match between what each connected system can reach and what was permitted is good enough is known from evidence, and something is done about it. What is looked at is stated by the connection record. It is held against the permission record. The evidence is stated by the connection record and the permission record. What was found is stated by access review, which activity 8.3.8.8 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the permission record. It starts when the permission record is written. It reads the connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It computes access review."
export const e8_3_8_8: Element = {
  id: "8.3.8.8", level: 4, parent: E8_3_8,
  pcf_id: 20764,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Connection, words: "the match between what each connected system can reach and what was permitted" }, {
    of: proposed({ record: Connection }, TEMPLATE_DRAFT),
    against: proposed({ record: Permission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Connection }, { record: Permission }], TEMPLATE_DRAFT),
    found: proposed({ computed: AccessReviewComputation, from: E8_3_8_8 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AccessReview, type: "computed", place: "inside", by: AccessReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("confirm that all the required regulations are followed", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
