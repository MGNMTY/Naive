import { E13_4_2, E13_4_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan, TrainingAndRolesRequest } from "../../../../shared/owed.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 11154, name: "Develop training plan"
// APQC PCF 8.0, element 11154, definition: "Creating a detailed summary of all the actions relevant to teaching a person a particular skill or type of behavior. Determine who will deliver the training. Determine when and where the apprentice or trainee needs to go to receive the structured component of the training."
// Ours, printed from the slots below, name: "Plan the training in the new way of working"
// Ours, printed from the slots below, definition: "Plan the training in the new way of working, so that people can do what the new way of working asks of them, and not only recall it. What people cannot do yet is stated by the change plan record and a training and roles request that activity 13.4.2.3 raises. Who is trained is stated by the change plan record and the project stakeholder register record. What they learn is stated by a training and roles request that activity 13.4.2.3 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the organizational change record is written or the change plan record is written. It reads the organizational change and change plan records. It is held to the decision rights record. The capabilities agent performs it. It raises a training and roles request."
export const e13_4_2_3: Element = {
  id: "13.4.2.3", level: 4, parent: E13_4_2,
  pcf_id: 11154,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: TrainingAndRolesRequest, words: "the new way of working" }, {
    gap: proposed([{ record: ChangePlan }, { request: TrainingAndRolesRequest, raised_by: E13_4_2_3 }], TEMPLATE_DRAFT),
    who: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    content: proposed({ request: TrainingAndRolesRequest, raised_by: E13_4_2_3 }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingAndRolesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: OrganizationalChange, place: "inside" }, { record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
