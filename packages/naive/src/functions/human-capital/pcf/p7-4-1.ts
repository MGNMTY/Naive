// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EmployeeRepresentativeNamed = owed("employee-representative-named", "trigger", "an event with no module yet", "employees name a representative");
const EmployeeRepresentativeRequired = owed("employee-representative-required", "trigger", "an event with no module yet", "the law requires an employee representative");

// APQC PCF 8.0, element 10483, name: "Manage labor relations"
// APQC PCF 8.0, element 10483, definition: "Managing labor relations, the collective bargaining process, and the relationships between the labor and management. Take care of employee grievances."
// Ours, printed from the slots below, name: "Manage the relationship with the people who speak for employees"
// Ours, printed from the slots below, definition: "Manage the relationship with the people who speak for employees, so that the people who speak for employees and the business both keep getting what they stay for. The other side is stated by the relationship record. What the business gets from it is stated by nothing, because no record says what the business gets from having someone speak for employees. What the business owes them is stated by the obligation record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the relationship record. How it stands now is seen from the relationship record. It starts when employees name a representative or the law requires an employee representative. It reads the relationship, people and obligation records. It is held to the decision rights record. The human capital agent performs it. It writes the relationship record."
export const e7_4_1: Element = {
  id: "7.4.1", level: 3, parent: E7_4,
  pcf_id: 10483,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "the people who speak for employees" }, {
    party: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    gives: proposed({ none: "no record says what the business gets from having someone speak for employees" }, TEMPLATE_DRAFT),
    owed: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: EmployeeRepresentativeNamed },
    { kind: "event", ref: EmployeeRepresentativeRequired },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
