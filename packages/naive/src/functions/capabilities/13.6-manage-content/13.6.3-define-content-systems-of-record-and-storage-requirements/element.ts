import { BUSINESS } from "../../../../core/element-id.ts";
import { E13, E13_6, E13_6_4_3 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent, ConnectionAdded, ContentAuditComputation, ContentSystemsOfRecordDecision, ObligationAdded } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const SystemOfRecordChoiceIsAPersonsControl = owed("system-of-record-choice-is-a-persons", "control", "a rule the function views name, with no module yet", "rule that a person chooses the system of record");
const BoxLivesOnlyOnTheNaivePlatformControl = owed("box-lives-only-on-the-naive-platform", "control", "a rule the function views name, with no module yet", "rule that a box lives only on the Naive platform");
const ContentKindAdded = owed("content-kind-added", "trigger", "an event with no module yet", "a new kind of content is added");

// APQC PCF 8.0, element 21660, name: "Define content systems of record and storage requirements"
// APQC PCF 8.0, element 21660, definition: "Defining requirements for systems of record and storage locations to ensure content is securely stored, retrievable, retained appropriately, and aligned with governance and compliance needs."
// Ours, printed from the slots below, name: "Define each requirement of the place where each kind of content is kept"
// Ours, printed from the slots below, definition: "Define each requirement of the place where each kind of content is kept, so that whoever makes the place where each kind of content is kept, and whoever checks it, mean the same thing by done. What must hold is stated by the content systems of record decision and the access and retention decision. Where it comes from is stated by the obligation record. What must meet it is stated by the knowledge sources record and the connection record. By when it must hold is stated by the obligation record. That it holds is shown by content audit, which activity 13.6.4.3 computes. It is changed or dropped only by the decision rights record. It starts when a new kind of content is added, an obligation is added or a connection is added. It reads the knowledge sources, connection and obligation records. It is held to the rule that a person chooses the system of record and the rule that a box lives only on the Naive platform. The capabilities agent performs it. It writes the request record. It records the content systems of record and access and retention decisions."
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
    { record: Request, type: "stored", place: "inside" },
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
