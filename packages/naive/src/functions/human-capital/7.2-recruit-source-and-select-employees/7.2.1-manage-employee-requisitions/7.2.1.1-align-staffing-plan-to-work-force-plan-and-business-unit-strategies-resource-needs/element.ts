import { E7_2_1, E7_2_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, StaffingAlignment, StaffingAlignmentComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 10445, name: "Align staffing plan to work force plan and business unit strategies/resource needs"
// APQC PCF 8.0, element 10445, definition: "Creating a correspondence between the plan for hiring new employees and the desired employee requirements. Staff an adequate amount of people with the appropriate skills to effectively accomplish its legislative, regulatory, service, and production requirements."
// Ours, printed from the slots below, name: "Make the assessment of the match between open hiring requests and the workforce plan"
// Ours, printed from the slots below, definition: "Make the assessment of the match between open hiring requests and the workforce plan, so that whether the match between open hiring requests and the workforce plan is good enough is known from evidence, and something is done about it. What is looked at is stated by the job requisition record. It is held against the team plan record. The evidence is stated by the job requisition record and the team plan record. What was found is stated by staffing alignment, which activity 7.2.1.1 computes. Who judges is stated by the decision rights record. What is done about it is stated by the job requisition record. It starts when the team plan opens a person seat. It reads the job requisition and team plan records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It computes staffing alignment."
export const e7_2_1_1: Element = {
  id: "7.2.1.1", level: 4, parent: E7_2_1,
  pcf_id: 10445,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.53), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TeamPlan, words: "the match between open hiring requests and the workforce plan" }, {
    of: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    against: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: JobRequisition }, { record: TeamPlan }], TEMPLATE_DRAFT),
    found: proposed({ computed: StaffingAlignmentComputation, from: E7_2_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StaffingAlignment, type: "computed", place: "inside", by: StaffingAlignmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
