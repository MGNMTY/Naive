// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7, E7_1_1, E7_1_2, E7_5_2, E7_5_4, E7_6_1, E7_7, E7_7_1, E7_7_4, E7_7_7, E7_7_8 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E9_5_2, E9_5_3 } from "../../finance/pcf/handles.ts";
import { E8_3_8 } from "../../it/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const NoPersonalDataBeyondWhatTheWorkNeedsControl = owed("no-personal-data-beyond-what-the-work-needs", "control", "a rule the function views name, with no module yet", "rule that no personal data goes beyond what the work needs");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HireSigned = owed("hire-signed", "trigger", "an event with no module yet", "a hire is signed");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const PersonSeatChanged = owed("person-seat-changed", "trigger", "an event with no module yet", "a person changes seat");
const RetentionDatePassed = owed("retention-date-passed", "trigger", "a schedule with no module yet", "a retention date passes");

// APQC PCF 8.0, element 10524, name: "Manage and maintain employee data"
// APQC PCF 8.0, element 10524, definition: "Capturing and updating employee information and data and information on the employees."
// Ours, printed from the slots below, name: "Keep up to date the information about each person who works for the business"
// Ours, printed from the slots below, definition: "Keep up to date the information about each person who works for the business, so that anyone who may see it can rely on what is on record about each person who works for the business. What it says is stated by the people record. Where it comes from is stated by the people record. What it is used for is stated by the role record and the pay run record. That it is right is shown by the people record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when the intake of a new business is finished, a hire is signed, a person changes seat or a retention date passes. It reads the people, obligation and connection records. It is held to the rule that no personal data goes beyond what the work needs. The human capital agent performs it. It writes the people record."
export const e7_7_3: Element = {
  id: "7.7.3", level: 3, parent: E7_7,
  pcf_id: 10524,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.5), content: proposed("keep up to date", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: People, words: "each person who works for the business" }, {
    holds: proposed({ record: People }, TEMPLATE_DRAFT),
    source: proposed({ record: People }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: Role }, { record: PayRun }], TEMPLATE_DRAFT),
    correct: proposed({ record: People }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: People, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: NoPersonalDataBeyondWhatTheWorkNeedsControl, source: E7 }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: HireSigned },
    { kind: "event", ref: PersonSeatChanged },
    { kind: "schedule", ref: RetentionDatePassed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_1_1,"kind":"input"},{"to":E7_5_4,"kind":"input"},{"to":E9_5_3,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E7_5_2,"kind":"input"},{"to":E7_6_1,"kind":"input"},{"to":E8_3_8,"kind":"input"},{"to":E9_5_2,"kind":"input"},{"to":E7_7_4,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
