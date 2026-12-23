// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_6, E7_6_3, E7_7_3 } from "./handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, WorkerTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const EmploymentObligationRequest = owed("employment-obligation", "request", "a request kind with no module yet", "employment obligation");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssignmentDecided = owed("assignment-decided", "trigger", "an event with no module yet", "a person decides an assignment");
const RelocationDecided = owed("relocation-decided", "trigger", "an event with no module yet", "a person decides a relocation");

// APQC PCF 8.0, element 17055, name: "Relocate employees and manage assignments"
// APQC PCF 8.0, element 17055, definition: "Managing the relocation of employees in order to carry out assignments. Manage internal business processes to transfer employees, their families, and/or entire departments of a business to a new location."
// Ours, printed from the slots below, name: "Make each change to where a person works"
// Ours, printed from the slots below, definition: "Make each change to where a person works, so that where a person works is altered on purpose, and what depended on the old way still works. What is altered is stated by the people record. Why it is made is stated by nothing, because no record says why a person is moved to another place. Whom and what it touches is stated by the people record and the obligation record. What could go wrong is stated by nothing, because no record says what could go wrong when a person moves to another place. How it is undone is stated by nothing, because no record says how a move to another place is undone. It is approved only by the decision rights record. That it took hold is shown by the people record. It starts when a person decides a relocation or a person decides an assignment. It reads the people, obligation and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the people record. It raises an employment obligation request."
export const e7_6_3: Element = {
  id: "7.6.3", level: 3, parent: E7_6,
  pcf_id: 17055,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: People, words: "where a person works" }, {
    from_to: proposed({ record: People }, TEMPLATE_DRAFT),
    reason: proposed({ none: "no record says why a person is moved to another place" }, TEMPLATE_DRAFT),
    touches: proposed([{ record: People }, { record: Obligation }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a person moves to another place" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a move to another place is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: People }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: EmploymentObligationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RelocationDecided },
    { kind: "event", ref: AssignmentDecided },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_7_3,"kind":"input"},{"to":E5_4_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10520, name: "Manage expatriates"
// APQC PCF 8.0, element 10520, definition: "Manage employees who are sent to live abroad or hired from abroad for a defined time period."
// Ours, printed from the slots below, name: "Look after each worker in a posting abroad"
// Ours, printed from the slots below, definition: "Look after each worker in a posting abroad, so that the right person does the work of a posting abroad, is treated fairly and knows where they stand. Who they are is stated by the people record. The stage they are at is stated by the people record. What work they do is stated by the people record. What they can do is stated by the skill record. What they are promised is stated by the employment contract record and the obligation record. What they want next is stated by nothing, because no record says what a person abroad wants to do next. It starts when a person decides a relocation or a person decides an assignment. It reads the people, obligation and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the people record."
export const e7_6_3_1: Element = {
  id: "7.6.3.1", level: 4, parent: E7_6_3,
  pcf_id: 10520,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("look after", TEMPLATE_DRAFT) },
  object: proposed(objectOf(WorkerTemplate, { of: People, words: "a posting abroad" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    stage: proposed({ record: People }, TEMPLATE_DRAFT),
    work: proposed({ record: People }, TEMPLATE_DRAFT),
    able: proposed({ record: Skill }, TEMPLATE_DRAFT),
    terms: proposed([{ record: EmploymentContract }, { record: Obligation }], TEMPLATE_DRAFT),
    wants: proposed({ none: "no record says what a person abroad wants to do next" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: People, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
