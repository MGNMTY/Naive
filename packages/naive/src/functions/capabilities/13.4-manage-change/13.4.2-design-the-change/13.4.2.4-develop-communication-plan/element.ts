import { E13_4_2, E13_4_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangeAdoptionComputation, ChangePlan } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";

// APQC PCF 8.0, element 11155, name: "Develop communication plan"
// APQC PCF 8.0, element 11155, definition: "Developing a plan for imparting or exchanging information relevant the to change. Define goals, objectives, and audience. Gather tools for all communications."
// Ours, printed from the slots below, name: "Plan the communication about a change"
// Ours, printed from the slots below, definition: "Plan the communication about a change, so that the people a change matters to know what they need to know, in time to use it. Whom it is for is stated by the change plan record and the project stakeholder register record. What it says is stated by the change plan record. In whose name it is sent is stated by the change plan record. Where and when it reaches them is stated by the change plan record. What it changed is seen from the project stakeholder register record and change adoption, which activity 13.4.3.4 computes. It goes out only once approved by the decision rights record. It starts when the organizational change record is written. It reads the organizational change and change plan records. It is held to the decision rights record. The capabilities agent performs it. It writes the decision record, project stakeholder register and employee communication records."
export const e13_4_2_4: Element = {
  id: "13.4.2.4", level: 4, parent: E13_4_2,
  pcf_id: 11155,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ChangePlan, words: "a change" }, {
    audience: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    message: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    sender: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    channel: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    effect: proposed([{ record: ProjectStakeholderRegister }, { computed: ChangeAdoptionComputation, from: E13_4_3_4 }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: OrganizationalChange, place: "inside" }, { record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
