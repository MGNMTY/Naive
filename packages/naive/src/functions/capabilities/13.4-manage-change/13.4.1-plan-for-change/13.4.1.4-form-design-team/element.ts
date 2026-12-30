import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrganizationStructure } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";

// APQC PCF 8.0, element 11142, name: "Form design team"
// APQC PCF 8.0, element 11142, definition: "Preparing a design team for implementing change throughout the organization."
// Ours, printed from the slots below, name: "Form the organization structure for the team that designs a change"
// Ours, printed from the slots below, definition: "Form the organization structure for the team that designs a change, so that everyone in the team that designs a change knows whom they work with, who decides and where to turn. The groups are stated by the change plan record. Who answers to whom is stated by the change plan record and the people record. The roles in each group are stated by the change plan record. How the groups work together is stated by the change plan record. It is settled, and changed, only by the decision rights record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project, people and team plan records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, project and decision record records."
export const e13_4_1_4: Element = {
  id: "13.4.1.4", level: 4, parent: E13_4_1,
  pcf_id: 11142,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("form", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrganizationStructure, { of: ChangePlan, words: "the team that designs a change" }, {
    units: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    lines: proposed([{ record: ChangePlan }, { record: People }], TEMPLATE_DRAFT),
    roles: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    together: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
