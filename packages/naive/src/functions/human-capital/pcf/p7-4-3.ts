// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { Relationship } from "../../metamodel/owed-records.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { LaborAgreementSigned, RepresentativeRelationshipQuiet } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";

// APQC PCF 8.0, element 10485, name: "Manage labor management partnerships"
// APQC PCF 8.0, element 10485, definition: "Handling partnerships between labor and management. Develop a lasting two-way relationship that is beneficial for the labor, management, and the organization."
export const e7_4_3: Element = {
  id: "7.4.3", level: 3, parent: E7_4,
  pcf_id: 10485,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Meeting, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LaborAgreementSigned },
    { kind: "schedule", ref: RepresentativeRelationshipQuiet },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
