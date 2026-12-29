import { E7_6_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { WorkerTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { EmploymentContract } from "../../../../../records/types/employment-contract.record.ts";
import { WorkAssignment } from "../../../../../records/types/work-assignment.record.ts";

// APQC PCF 8.0, element 10520, name: "Manage expatriates"
// APQC PCF 8.0, element 10520, definition: "Manage employees who are sent to live abroad or hired from abroad for a defined time period."
// Ours, printed from the slots below, name: "Look after each worker in a posting abroad"
// Ours, printed from the slots below, definition: "Look after each worker in a posting abroad, so that the right person does the work of a posting abroad, is treated fairly and knows where they stand. Who they are is stated by the people record. The stage they are at is stated by the people record. What work they do is stated by the people record. What they can do is stated by the skill record. What they are promised is stated by the employment contract record and the obligation record. What they want next is stated by nothing, because no record says what a person abroad wants to do next. It starts when a person decides a relocation or a person decides an assignment. It reads the people, obligation and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the people and work assignment records."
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
  outputs: [
    { record: People, type: "stored", place: "inside" },
    { record: WorkAssignment, type: "stored", place: "inside" },
  ],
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
