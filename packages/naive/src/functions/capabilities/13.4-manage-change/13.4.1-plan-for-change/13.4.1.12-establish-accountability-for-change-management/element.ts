import { E13_4_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11148, name: "Establish accountability for change management"
// APQC PCF 8.0, element 11148, definition: "Identifying and assigning the people accountable for effective change management. Hold managers accountable for ensuring change happens systematically and rigorously. Ensure that certain behaviors are rewarded or reprimanded accordingly."
// Ours, printed from the slots below, name: "Assign each role in answering for the result of a change"
// Ours, printed from the slots below, definition: "Assign each role in answering for the result of a change, so that every part of answering for the result of a change has one holder who knows it is theirs. What its holder answers for is stated by the change plan record. What its holder may decide is stated by the decision rights record. What its holder must be able to do is stated by nothing, because no record says what a person who answers for a change must be able to do. Who holds it is stated by the change plan record and the people record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record names who stands in for the person who answers for a change. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project and people records. It is held to the decision rights record. The capabilities agent performs it. It writes the project, project stakeholder register and request records."
export const e13_4_1_12: Element = {
  id: "13.4.1.12", level: 4, parent: E13_4_1,
  pcf_id: 11148,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("assign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: ChangePlan, words: "answering for the result of a change" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    may: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    needs: proposed({ none: "no record says what a person who answers for a change must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed([{ record: ChangePlan }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for the person who answers for a change" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
