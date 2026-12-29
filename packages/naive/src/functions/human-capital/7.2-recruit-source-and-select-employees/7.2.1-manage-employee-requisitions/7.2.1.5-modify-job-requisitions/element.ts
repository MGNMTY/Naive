import { E7_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 10450, name: "Modify job requisitions"
// APQC PCF 8.0, element 10450, definition: "Making the necessary alterations to job requisitions. Revamp or revise the job requisitions in case a position is filled or is not vacant anymore, as well as in case of any new openings. (It involves Manage the internal/external job posting websites [10449] to make the necessary changes.)"
// Ours, printed from the slots below, name: "Make each change to an open hiring request"
// Ours, printed from the slots below, definition: "Make each change to an open hiring request, so that an open hiring request is altered on purpose, and what depended on the old way still works. What is altered is stated by the job requisition record. Why it is made is stated by the job requisition record and the team plan record. Whom and what it touches is stated by the job requisition record. What could go wrong is stated by nothing, because no record says what could go wrong when a hiring request changes. How it is undone is stated by nothing, because no record says how a changed hiring request is put back. It is approved only by the decision rights record. That it took hold is shown by the job requisition record. It starts when the team plan opens a person seat. It reads the job requisition and team plan records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record."
export const e7_2_1_5: Element = {
  id: "7.2.1.5", level: 4, parent: E7_2_1,
  pcf_id: 10450,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: JobRequisition, words: "an open hiring request" }, {
    from_to: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    reason: proposed([{ record: JobRequisition }, { record: TeamPlan }], TEMPLATE_DRAFT),
    touches: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a hiring request changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a changed hiring request is put back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: JobRequisition, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make the necessary changes", DEFINITION_CUE, 0.75, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
