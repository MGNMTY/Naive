import { E13_1_4, E13_1_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ProcessTrainingRequest } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 16393, name: "Provide process training"
// APQC PCF 8.0, element 16393, definition: "Providing training for the employees and process owners that administer the business processes. Design internal training programs or source third party agencies to provide the skills and training necessary."
// Ours, printed from the slots below, name: "Ask for the training in running a process"
// Ours, printed from the slots below, definition: "Ask for the training in running a process, so that people can do what running a process asks of them, and not only recall it. What people cannot do yet is stated by a process training request that activity 13.1.4.1 raises and the skill record. Who is trained is stated by the process record. What they learn is stated by the process record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the weekly process review falls due or a reading crosses its measure's decision criteria. It reads the process and metric reading records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It raises a process training request."
export const e13_1_4_1: Element = {
  id: "13.1.4.1", level: 4, parent: E13_1_4,
  pcf_id: 16393,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Process, words: "running a process" }, {
    gap: proposed([{ request: ProcessTrainingRequest, raised_by: E13_1_4_1 }, { record: Skill }], TEMPLATE_DRAFT),
    who: proposed({ record: Process }, TEMPLATE_DRAFT),
    content: proposed({ record: Process }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcessTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide the skills and training necessary", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
