import { E8_6_5, E8_6_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, TrainingRequest } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20859, name: "Conduct IT training"
// APQC PCF 8.0, element 20859, definition: "Preparing users for changes in IT solutions. Conduct training sessions and engagement activities to familiarize users with the new changes. Implementing the programs for training IT employees."
// Ours, printed from the slots below, name: "Give the training in IT that has just changed"
// Ours, printed from the slots below, definition: "Give the training in IT that has just changed, so that people can do what IT that has just changed asks of them, and not only recall it. What people cannot do yet is stated by the change request record. Who is trained is stated by the team plan record and the change request record. What they learn is stated by a training request that activity 8.6.5.1 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when a release is verified. It reads the change request, team plan, training plan and software release records. The IT agent performs it. It writes the training record record. It raises a training request."
export const e8_6_5_1: Element = {
  id: "8.6.5.1", level: 4, parent: E8_6_5,
  pcf_id: 20859,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.56), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ChangeRequest, words: "IT that has just changed" }, {
    gap: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    content: proposed({ request: TrainingRequest, raised_by: E8_6_5_1 }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: TrainingPlan, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to familiarize users with the new changes", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
