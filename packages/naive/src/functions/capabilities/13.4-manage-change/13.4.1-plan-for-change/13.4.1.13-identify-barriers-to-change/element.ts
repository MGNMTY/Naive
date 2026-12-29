import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11149, name: "Identify barriers to change"
// APQC PCF 8.0, element 11149, definition: "Recognizing the circumstances or obstacles that keep the organization from progressing. Identify who and what are the resources resisting change. Identify integration failures, threats by competitive forces, and complexity failures."
// Ours, printed from the slots below, name: "Find each risk to getting a change accepted"
// Ours, printed from the slots below, definition: "Find each risk to getting a change accepted, so that what could harm getting a change accepted is answered before it happens. What could happen is stated by the change plan record. What would cause it is stated by the change plan record and the project stakeholder register record. Its likelihood is stated by nothing, because the change plan names what stands in the way but not how likely it is to stop the change. What it would do is stated by the change plan record. What is done about it is stated by the change plan record. Who answers for it is stated by the change plan record. When it is looked at again is stated by nothing, because no record says when the barriers to a change are looked at again. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the organizational change, change plan, project stakeholder register and risk records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, project stakeholder register and request records."
export const e13_4_1_13: Element = {
  id: "13.4.1.13", level: 4, parent: E13_4_1,
  pcf_id: 11149,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: ChangePlan, words: "getting a change accepted" }, {
    event: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    source: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    likelihood: proposed({ none: "the change plan names what stands in the way but not how likely it is to stop the change" }, TEMPLATE_DRAFT),
    effect: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    answer: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the barriers to a change are looked at again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
