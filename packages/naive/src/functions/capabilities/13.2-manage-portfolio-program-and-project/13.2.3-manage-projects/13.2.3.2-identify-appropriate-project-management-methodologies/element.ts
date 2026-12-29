import { E13_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 11119, name: "Identify appropriate project management methodologies"
// APQC PCF 8.0, element 11119, definition: "Identifying and implementing the techniques and procedures for managing business projects. Identify the most appropriate models, which are to be employed by the project managers for the purpose of designing, planning, implementing, and achieving project objectives. Examine and assess various project management methodologies such as adaptive project framework, agile development, crystal methods, and feature-driven development."
// Ours, printed from the slots below, name: "Make the decision about which way of working suits a project"
// Ours, printed from the slots below, definition: "Make the decision about which way of working suits a project, so that the choice about which way of working suits a project is made once, by the one who may make it, for reasons that can be read later. The question is stated by the project record. What could be chosen is stated by nothing, because no record lists the ways of working a project can choose from. The options are judged by the requirement record. What is known about each option is stated by the project record and the requirement record. Who may decide is stated by the decision rights record. What follows from it is stated by nothing, because the design names no record that keeps this choice. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and requirement records. It is held to the decision rights record. The founder performs it. It writes the decision record, project and request records."
export const e13_2_3_2: Element = {
  id: "13.2.3.2", level: 4, parent: E13_2_3,
  pcf_id: 11119,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "which way of working suits a project" }, {
    question: proposed({ record: Project }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record lists the ways of working a project can choose from" }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Requirement }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ none: "the design names no record that keeps this choice" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
