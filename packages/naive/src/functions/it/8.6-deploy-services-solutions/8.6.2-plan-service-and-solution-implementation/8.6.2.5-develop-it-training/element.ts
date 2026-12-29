import { E8_6_2, E8_6_2_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, TrainingRequest } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20837, name: "Develop IT training"
// APQC PCF 8.0, element 20837, definition: "Create and manage employee training programs by considering the need and availability of these programs. Manage all aspects related to the training programs."
// Ours, printed from the slots below, name: "Prepare the training in IT that is about to change"
// Ours, printed from the slots below, definition: "Prepare the training in IT that is about to change, so that people can do what IT that is about to change asks of them, and not only recall it. What people cannot do yet is stated by the change request record. Who is trained is stated by the team plan record and the change request record. What they learn is stated by a training request that activity 8.6.2.5 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the change request record is written. It reads the change request, team plan and skill records. The IT agent performs it. It writes the training plan and request records. It raises a training request."
export const e8_6_2_5: Element = {
  id: "8.6.2.5", level: 4, parent: E8_6_2,
  pcf_id: 20837,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.64), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ChangeRequest, words: "IT that is about to change" }, {
    gap: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    content: proposed({ request: TrainingRequest, raised_by: E8_6_2_5 }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Skill, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
