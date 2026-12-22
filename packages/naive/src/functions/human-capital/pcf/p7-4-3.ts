// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LaborAgreementSigned = owed("labor-agreement-signed", "trigger", "an event with no module yet", "a labor agreement is signed");
const RepresentativeRelationshipQuiet = owed("representative-relationship-quiet", "trigger", "a schedule with no module yet", "the relationship with an employee representative is quiet past its timer");

// APQC PCF 8.0, element 10485, name: "Manage labor management partnerships"
// APQC PCF 8.0, element 10485, definition: "Handling partnerships between labor and management. Develop a lasting two-way relationship that is beneficial for the labor, management, and the organization."
// Ours, printed from the slots below, name: "Build the relationship with employee representatives as partners in running the business"
// Ours, printed from the slots below, definition: "Build the relationship with employee representatives as partners in running the business, so that employee representatives as partners in running the business and the business both keep getting what they stay for. The other side is stated by the relationship record. What the business gets from it is stated by nothing, because no record says what the business gets from running things together with representatives. What the business owes them is stated by nothing, because no record says what the business has promised its partners among employees. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the relationship record and the meeting record. How it stands now is seen from the relationship record. It starts when a labor agreement is signed or the relationship with an employee representative is quiet past its timer. It reads the relationship and meeting records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the relationship record."
export const e7_4_3: Element = {
  id: "7.4.3", level: 3, parent: E7_4,
  pcf_id: 10485,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "employee representatives as partners in running the business" }, {
    party: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    gives: proposed({ none: "no record says what the business gets from running things together with representatives" }, TEMPLATE_DRAFT),
    owed: proposed({ none: "no record says what the business has promised its partners among employees" }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed([{ record: Relationship }, { record: Meeting }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
