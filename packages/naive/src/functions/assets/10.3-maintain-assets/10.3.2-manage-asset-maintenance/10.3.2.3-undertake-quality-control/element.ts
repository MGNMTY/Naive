import { E10_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent } from "../../../../shared/owed.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19248, name: "Undertake quality control"
// APQC PCF 8.0, element 19248, definition: "Implementing a checks and balances system to verify that the maintenance was performed correctly. Rework when errors are found."
// Ours, printed from the slots below, name: "Carry out the assessment of a finished maintenance job"
// Ours, printed from the slots below, definition: "Carry out the assessment of a finished maintenance job, so that whether a finished maintenance job is good enough is known from evidence, and something is done about it. What is looked at is stated by the work order record. It is held against the maintenance plan record. The evidence is stated by the work order record. What was found is stated by the work order record. Who judges is stated by nothing, because a work order names who did the job, and not who checked it. What is done about it is stated by the work order record. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the work order and maintenance plan records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the work order record."
export const e10_3_2_3: Element = {
  id: "10.3.2.3", level: 4, parent: E10_3_2,
  pcf_id: 19248,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: WorkOrder, words: "a finished maintenance job" }, {
    of: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    against: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    found: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    by: proposed({ none: "a work order names who did the job, and not who checked it" }, TEMPLATE_DRAFT),
    next: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
