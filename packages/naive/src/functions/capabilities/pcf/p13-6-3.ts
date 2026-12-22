// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_6, E13_6_3, E13_6_4_3, E13_6_4_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../metamodel/derivations.ts";
import { AccessRight, PolicyTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContentAuditComputation = owed("content-audit", "computation", "a computation with no module yet");
const BoxLivesOnlyOnTheNaivePlatformControl = owed("box-lives-only-on-the-naive-platform", "control", "a rule the function views name, with no module yet", "rule that a box lives only on the Naive platform");
const SystemOfRecordChoiceIsAPersonsControl = owed("system-of-record-choice-is-a-persons", "control", "a rule the function views name, with no module yet", "rule that a person chooses the system of record");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const ContentSystemsOfRecordDecision = owed("content-systems-of-record", "decision", "a decision kind with no module yet", "content systems of record");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ConnectionAdded = owed("connection-added", "trigger", "an event with no module yet", "a connection is added");
const ContentKindAdded = owed("content-kind-added", "trigger", "an event with no module yet", "a new kind of content is added");
const ObligationAdded = owed("obligation-added", "trigger", "an event with no module yet", "an obligation is added");

// APQC PCF 8.0, element 21660, name: "Define content systems of record and storage requirements"
// APQC PCF 8.0, element 21660, definition: "Defining requirements for systems of record and storage locations to ensure content is securely stored, retrievable, retained appropriately, and aligned with governance and compliance needs."
// Ours, printed from the slots below, name: "Define each requirement of the place where each kind of content is kept"
// Ours, printed from the slots below, definition: "Define each requirement of the place where each kind of content is kept, so that whoever makes the place where each kind of content is kept, and whoever checks it, mean the same thing by done. What must hold is stated by the content systems of record decision and the access and retention decision. Where it comes from is stated by the obligation record. What must meet it is stated by the knowledge sources record and the connection record. By when it must hold is stated by the obligation record. That it holds is shown by content audit, which activity 13.6.4.3 computes. It is changed or dropped only by the decision rights record. It starts when a new kind of content is added, an obligation is added or a connection is added. It reads the knowledge sources, connection and obligation records. It is held to the rule that a person chooses the system of record and the rule that a box lives only on the Naive platform. The capabilities agent performs it. It records the content systems of record and access and retention decisions."
export const e13_6_3: Element = {
  id: "13.6.3", level: 3, parent: E13_6,
  pcf_id: 21660,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: KnowledgeSources, words: "the place where each kind of content is kept" }, {
    must_hold: proposed([{ decision: ContentSystemsOfRecordDecision }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    asked_by: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed({ computed: ContentAuditComputation, from: E13_6_4_3 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContentSystemsOfRecordDecision, type: "stored", place: "inside" },
    { record: AccessAndRetentionDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SystemOfRecordChoiceIsAPersonsControl, source: E13 },
    { ref: BoxLivesOnlyOnTheNaivePlatformControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ContentKindAdded },
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: ConnectionAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure content is securely stored", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21661, name: "Define content access controls"
// APQC PCF 8.0, element 21661, definition: "Defining rules and permissions that govern who can create, view, modify, and distribute content to protect sensitive information and support appropriate access."
// Ours, printed from the slots below, name: "Define the access rights to each kind of content"
// Ours, printed from the slots below, definition: "Define the access rights to each kind of content, so that only those who need each kind of content can reach it, and only while they need it. Who holds it is stated by the permission record. What they may do is stated by the access and retention decision. What they need it for is stated by the access and retention decision. They prove who they are by nothing, because the decision names groups of readers and not how they prove who they are. It is granted only by the decision rights record. When it ends is stated by nothing, because the decision does not say when a reader's access ends. It starts when a new kind of content is added, an obligation is added or a connection is added. It reads the knowledge sources and obligation records. It is held to the rule that a person chooses the system of record and the rule that a box lives only on the Naive platform. The founder performs it. It records the access and retention decision."
export const e13_6_3_1: Element = {
  id: "13.6.3.1", level: 4, parent: E13_6_3,
  pcf_id: 21661,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AccessRight, { of: KnowledgeArticle, words: "each kind of content" }, {
    who: proposed({ record: Permission }, TEMPLATE_DRAFT),
    may: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    because: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    proved: proposed({ none: "the decision names groups of readers and not how they prove who they are" }, TEMPLATE_DRAFT),
    granted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    ends: proposed({ none: "the decision does not say when a reader's access ends" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AccessAndRetentionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to protect sensitive information and support appropriate access", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21662, name: "Develop content audit and retention requirements"
// APQC PCF 8.0, element 21662, definition: "Establishing audit and retention requirements to ensure content is reviewed, retained, archived, or disposed of in accordance with governance, legal, and operational obligations."
// Ours, printed from the slots below, name: "Write the policy on checking, keeping and disposing of content"
// Ours, printed from the slots below, definition: "Write the policy on checking, keeping and disposing of content, so that every case of checking, keeping and disposing of content is decided the same way, without asking each time. The rules are stated by the access and retention decision. Whom and what they bind is stated by the knowledge article record and the knowledge sources record. The figures it fixes are stated by the access and retention decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from content audit, which activity 13.6.4.5 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision gives no date for reading it again. It starts when a new kind of content is added, an obligation is added or a connection is added. It reads the knowledge sources and obligation records. It is held to the rule that a person chooses the system of record and the rule that a box lives only on the Naive platform. The founder performs it. It records the access and retention decision."
export const e13_6_3_2: Element = {
  id: "13.6.3.2", level: 4, parent: E13_6_3,
  pcf_id: 21662,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: KnowledgeArticle, words: "checking, keeping and disposing of content" }, {
    rules: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    binds: proposed([{ record: KnowledgeArticle }, { record: KnowledgeSources }], TEMPLATE_DRAFT),
    limits: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision gives no date for reading it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AccessAndRetentionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to ensure content", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
