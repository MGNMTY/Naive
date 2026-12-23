// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_5_4, E13_6, E13_6_4, E13_6_4_3, E13_6_4_4, E13_6_4_5, E13_6_4_6, E13_6_5 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, IssueTemplate, ObligationTemplate, PlanTemplate, RoleTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContentAuditComputation = owed("content-audit", "computation", "a computation with no module yet");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const ContentSystemsOfRecordDecision = owed("content-systems-of-record", "decision", "a decision kind with no module yet", "content systems of record");
const ContentAudit = owed("content-audit", "record-type", "a derived record type with no module yet");
const FixNonComplianceRequest = owed("fix-non-compliance", "request", "a request kind with no module yet", "fix non-compliance");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ContentAuditDue = owed("content-audit-due", "trigger", "a schedule with no module yet", "a content audit falls due");
const ContentSystemsOfRecordDecided = owed("content-systems-of-record-decided", "trigger", "an event with no module yet", "the content systems of record are decided");

// APQC PCF 8.0, element 21663, name: "Manage content infrastructure"
// APQC PCF 8.0, element 21663, definition: "Managing the systems, tools, and repositories that support content storage, access, administration, and control across the content lifecycle. Consider AI supported content services (e.g., auto classification, semantic enrichment, embeddings stores, and knowledge graph infrastructure)."
// Ours, printed from the slots below, name: "Run the system for storing and controlling content"
// Ours, printed from the slots below, definition: "Run the system for storing and controlling content, so that those who rely on storing and controlling content can count on it to work, and know what happens when it does not. What it does for its users is stated by the content systems of record decision. What it is made of is stated by the knowledge sources record. What it is connected to is stated by the connection record. Who uses it is stated by the permission record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when the content systems of record are decided or a content audit falls due. It reads the knowledge sources, connection and obligation records. It is held to the content systems of record and access and retention records. The capabilities agent performs it. It writes the knowledge sources record. It raises a request to fix non-compliance. It computes content audit."
export const e13_6_4: Element = {
  id: "13.6.4", level: 3, parent: E13_6,
  pcf_id: 21663,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: KnowledgeSources, words: "storing and controlling content" }, {
    does: proposed({ decision: ContentSystemsOfRecordDecision }, TEMPLATE_DRAFT),
    parts: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Permission }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeSources, type: "stored", place: "inside" },
    { record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation },
    { record: FixNonComplianceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ContentSystemsOfRecordDecision, source: E13 },
    { ref: AccessAndRetentionDecision, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ContentSystemsOfRecordDecided },
    { kind: "schedule", ref: ContentAuditDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_5,"kind":"mechanism"},{"to":E13_5_4,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 21664, name: "Set up and maintain systems of record and storage locations"
// APQC PCF 8.0, element 21664, definition: "Establishing and maintaining content repositories and systems of record to support secure storage, organization, access, and lifecycle management."
// Ours, printed from the slots below, name: "Set up the system for keeping each kind of content in its one official place"
// Ours, printed from the slots below, definition: "Set up the system for keeping each kind of content in its one official place, so that those who rely on keeping each kind of content in its one official place can count on it to work, and know what happens when it does not. What it does for its users is stated by the content systems of record decision. What it is made of is stated by the knowledge sources record. What it is connected to is stated by the connection record. Who uses it is stated by the access and retention decision. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when the content systems of record are decided or a content audit falls due. It reads the knowledge sources and connection records. It is held to the content systems of record record. The capabilities agent performs it. It writes the knowledge sources record."
export const e13_6_4_1: Element = {
  id: "13.6.4.1", level: 4, parent: E13_6_4,
  pcf_id: 21664,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.58), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: KnowledgeSources, words: "keeping each kind of content in its one official place" }, {
    does: proposed({ decision: ContentSystemsOfRecordDecision }, TEMPLATE_DRAFT),
    parts: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeSources, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ContentSystemsOfRecordDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support secure storage", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21665, name: "Implement and execute content administration responsibilities"
// APQC PCF 8.0, element 21665, definition: "Executing administrative activities required to manage content systems, permissions, structures, and configurations in accordance with defined standards and governance."
// Ours, printed from the slots below, name: "Assign each role in looking after the places where content is kept"
// Ours, printed from the slots below, definition: "Assign each role in looking after the places where content is kept, so that every part of looking after the places where content is kept has one holder who knows it is theirs. What its holder answers for is stated by the knowledge sources record. What its holder may decide is stated by the access and retention decision. What its holder must be able to do is stated by nothing, because nothing written says what the person who looks after a place must be able to do. Who holds it is stated by the knowledge sources record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because the list of places names no stand-in. It starts when the content systems of record are decided or a content audit falls due. It reads the knowledge sources record. It is held to the content systems of record and access and retention records. The capabilities agent performs it. It writes the knowledge sources record."
export const e13_6_4_2: Element = {
  id: "13.6.4.2", level: 4, parent: E13_6_4,
  pcf_id: 21665,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("assign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: KnowledgeSources, words: "looking after the places where content is kept" }, {
    does: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    may: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    needs: proposed({ none: "nothing written says what the person who looks after a place must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "the list of places names no stand-in" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeSources, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeSources, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ContentSystemsOfRecordDecision, source: E13_6_4 },
    { ref: AccessAndRetentionDecision, source: E13_6_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21666, name: "Audit content compliance"
// APQC PCF 8.0, element 21666, definition: "Overseeing activities to verify that content complies with established standards, policies, and requirements across its lifecycle."
// Ours, printed from the slots below, name: "Check the obligations on the content the business keeps"
// Ours, printed from the slots below, definition: "Check the obligations on the content the business keeps, so that the business does what it must about the content the business keeps, and can show that it did. What must or must not be done is stated by the obligation record and the access and retention decision. Where it comes from is stated by the obligation record. Who must do it is stated by the knowledge sources record. By when is stated by the obligation record. That it was kept is shown by content audit, which activity 13.6.4.3 computes. What follows when it is not kept is stated by the obligation record and a request to fix non-compliance that activity 13.6.4.6 raises. It starts when the knowledge sources record is written. It reads the knowledge sources and obligation records. It is held to the access and retention record. The capabilities agent performs it. It computes content audit."
export const e13_6_4_3: Element = {
  id: "13.6.4.3", level: 4, parent: E13_6_4,
  pcf_id: 21666,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("check", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: KnowledgeArticle, words: "the content the business keeps" }, {
    says: proposed([{ record: Obligation }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed({ computed: ContentAuditComputation, from: E13_6_4_3 }, TEMPLATE_DRAFT),
    broken: proposed([{ record: Obligation }, { request: FixNonComplianceRequest, raised_by: E13_6_4_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify that content complies with established standards , policies , and requirements across its lifecycle", DEFINITION_CUE, 0.96),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21667, name: "Plan content audits"
// APQC PCF 8.0, element 21667, definition: "Planning content audits by defining scope, criteria, timing, and responsibilities to assess compliance and effectiveness of content management practices."
// Ours, printed from the slots below, name: "Draw up the plan for the next round of content checks"
// Ours, printed from the slots below, definition: "Draw up the plan for the next round of content checks, so that those who work on the next round of content checks reach one result by a date, and each knows their part. The result it is meant to reach is stated by the access and retention decision. The work that gets there is stated by content audit, which activity 13.6.4.4 computes. Who does each part is stated by the knowledge sources record. By when each part is done is stated by content audit, which activity 13.6.4.4 computes. The money and hours it may use are stated by nothing, because no money or hours are set apart for these checks. What it takes for granted is stated by nothing, because nothing written says what the plan takes for granted. Whether it is on course is seen from content audit, which activity 13.6.4.5 computes. It is approved only by the decision rights record. It starts when the knowledge sources record is written. It reads the knowledge sources and obligation records. It is held to the access and retention record. The capabilities agent performs it. It computes content audit."
export const e13_6_4_4: Element = {
  id: "13.6.4.4", level: 4, parent: E13_6_4,
  pcf_id: 21667,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: KnowledgeArticle, words: "the next round of content checks" }, {
    result: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    work: proposed({ computed: ContentAuditComputation, from: E13_6_4_4 }, TEMPLATE_DRAFT),
    who: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    dates: proposed({ computed: ContentAuditComputation, from: E13_6_4_4 }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no money or hours are set apart for these checks" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "nothing written says what the plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21668, name: "Perform content audits"
// APQC PCF 8.0, element 21668, definition: "Conducting reviews of content to evaluate compliance with defined standards, controls, and retention requirements. Includes auditing for semantic accuracy, metadata completeness, and AI-readiness. Consider leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Carry out the assessment of each piece of content picked for a check"
// Ours, printed from the slots below, definition: "Carry out the assessment of each piece of content picked for a check, so that whether each piece of content picked for a check is good enough is known from evidence, and something is done about it. What is looked at is stated by the knowledge article record. It is held against the access and retention decision and the obligation record. The evidence is stated by the knowledge sources record and the connection record. What was found is stated by content audit, which activity 13.6.4.5 computes. Who judges is stated by nothing, because code runs the check and nobody is named to judge the result. What is done about it is stated by a request to fix non-compliance that activity 13.6.4.6 raises. It starts when the knowledge sources record is written. It reads the knowledge sources and connection records. It is held to the access and retention record. The capabilities agent performs it. It computes content audit."
export const e13_6_4_5: Element = {
  id: "13.6.4.5", level: 4, parent: E13_6_4,
  pcf_id: 21668,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: KnowledgeArticle, words: "each piece of content picked for a check" }, {
    of: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    against: proposed([{ decision: AccessAndRetentionDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code runs the check and nobody is named to judge the result" }, TEMPLATE_DRAFT),
    next: proposed({ request: FixNonComplianceRequest, raised_by: E13_6_4_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21669, name: "Track content non-compliance resolution"
// APQC PCF 8.0, element 21669, definition: "Tracking identified content non-compliance issues and monitoring corrective actions to ensure timely resolution and adherence to content standards."
// Ours, printed from the slots below, name: "Follow up each issue with content that breaks a rule"
// Ours, printed from the slots below, definition: "Follow up each issue with content that breaks a rule, so that what has gone wrong with content that breaks a rule is put right, and does not come back. What went wrong is stated by content audit, which activity 13.6.4.5 computes. Whom it harms, and how badly, is stated by nothing, because the check does not say who is harmed. Why it happened is stated by nothing, because the check finds what is wrong and not why. What puts it right is stated by a request to fix non-compliance that activity 13.6.4.6 raises. Who answers for it is stated by the knowledge sources record. That it is over is shown by content audit, which activity 13.6.4.5 computes. It starts when the content audit record is written or the knowledge sources record is written. It reads the content audit and knowledge sources records. It is held to the content systems of record and access and retention records. The capabilities agent performs it. It raises a request to fix non-compliance."
export const e13_6_4_6: Element = {
  id: "13.6.4.6", level: 4, parent: E13_6_4,
  pcf_id: 21669,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("follow up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: KnowledgeArticle, words: "content that breaks a rule" }, {
    what: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    harmed: proposed({ none: "the check does not say who is harmed" }, TEMPLATE_DRAFT),
    cause: proposed({ none: "the check finds what is wrong and not why" }, TEMPLATE_DRAFT),
    fix: proposed({ request: FixNonComplianceRequest, raised_by: E13_6_4_6 }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FixNonComplianceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContentAudit, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure timely resolution", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
