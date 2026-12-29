import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11141, name: "Identify change champion(s)"
// APQC PCF 8.0, element 11141, definition: "Identifying people exhibit an extraordinary interest in the adoption, implementation, and success of the change. Engage champions in each division or team. Define the roles and responsibilities for the change champions. Determine criteria for selecting change champions. Provide training sessions to champions. Reward and recognize champions."
// Ours, printed from the slots below, name: "Find people for each role in winning each team over to a change"
// Ours, printed from the slots below, definition: "Find people for each role in winning each team over to a change, so that every part of winning each team over to a change has one holder who knows it is theirs. What its holder answers for is stated by the change plan record. What its holder may decide is stated by nothing, because no record says what a champion of a change may decide. What its holder must be able to do is stated by the change plan record. Who holds it is stated by the change plan record and the people record. Who oversees it is stated by the change plan record. Who stands in is stated by nothing, because no record names who stands in for a champion of a change. It starts when the project stakeholder register record is written. It reads the people, team plan and project stakeholder register records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, decision record and request records."
export const e13_4_1_3: Element = {
  id: "13.4.1.3", level: 4, parent: E13_4_1,
  pcf_id: 11141,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("find people for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: ChangePlan, words: "winning each team over to a change" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    may: proposed({ none: "no record says what a champion of a change may decide" }, TEMPLATE_DRAFT),
    needs: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    holder: proposed([{ record: ChangePlan }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a champion of a change" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
