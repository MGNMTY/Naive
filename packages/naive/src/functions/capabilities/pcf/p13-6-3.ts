// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_6, E13_6_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BoxLivesOnlyOnTheNaivePlatformControl, SystemOfRecordChoiceIsAPersonsControl } from "../../metamodel/owed-controls.ts";
import { AccessAndRetentionDecision, ContentSystemsOfRecordDecision } from "../../metamodel/owed-decisions.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { ConnectionAdded, ContentKindAdded, ObligationAdded } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 21660, name: "Define content systems of record and storage requirements"
// APQC PCF 8.0, element 21660, definition: "Defining requirements for systems of record and storage locations to ensure content is securely stored, retrievable, retained appropriately, and aligned with governance and compliance needs."
export const e13_6_3: Element = {
  id: "13.6.3", level: 3, parent: E13_6,
  pcf_id: 21660,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("ensure content is securely stored", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21661, name: "Define content access controls"
// APQC PCF 8.0, element 21661, definition: "Defining rules and permissions that govern who can create, view, modify, and distribute content to protect sensitive information and support appropriate access."
export const e13_6_3_1: Element = {
  id: "13.6.3.1", level: 4, parent: E13_6_3,
  pcf_id: 21661,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AccessAndRetentionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to protect sensitive information and support appropriate access", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21662, name: "Develop content audit and retention requirements"
// APQC PCF 8.0, element 21662, definition: "Establishing audit and retention requirements to ensure content is reviewed, retained, archived, or disposed of in accordance with governance, legal, and operational obligations."
export const e13_6_3_2: Element = {
  id: "13.6.3.2", level: 4, parent: E13_6_3,
  pcf_id: 21662,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AccessAndRetentionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to ensure content", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};
