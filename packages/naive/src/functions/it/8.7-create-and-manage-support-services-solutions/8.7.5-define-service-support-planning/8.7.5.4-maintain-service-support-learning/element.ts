import { E8_7_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20943, name: "Maintain service support learning"
// APQC PCF 8.0, element 20943, definition: "Maintaining and transfer of knowledge towards service support with the change/upgrade in technology over a stipulated period. Ensure IT staff is well trained and tested on the new learning of service support."
// Ours, printed from the slots below, name: "Keep up the training in giving IT support as the technology changes"
// Ours, printed from the slots below, definition: "Keep up the training in giving IT support as the technology changes, so that people can do what giving IT support as the technology changes asks of them, and not only recall it. What people cannot do yet is stated by the postmortem record and the skill record. Who is trained is stated by the team plan record. What they learn is stated by the training plan record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when a period ends or a support case could have run long since the last run. It reads the postmortem, team plan, skill and change request records. The IT agent performs it. It writes the training plan and request records."
export const e8_7_5_4: Element = {
  id: "8.7.5.4", level: 4, parent: E8_7_5,
  pcf_id: 20943,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: TrainingPlan, words: "giving IT support as the technology changes" }, {
    gap: proposed([{ record: Postmortem }, { record: Skill }], TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    content: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: Postmortem, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Skill, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
