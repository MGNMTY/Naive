import { E7_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 10452, name: "Manage requisition dates"
// APQC PCF 8.0, element 10452, definition: "Determining and managing the dates for the employee requisition process."
// Ours, printed from the slots below, name: "Keep the schedule for filling an open role"
// Ours, printed from the slots below, definition: "Keep the schedule for filling an open role, so that everyone and everything filling an open role needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the job requisition record. When each item starts and ends is stated by the job requisition record. Who and what each item needs is stated by the job requisition record. What must come before what is stated by nothing, because no record says which hiring step must wait for another. What gives way when two collide is stated by nothing, because no record says what gives way when hiring dates collide. An item is moved only by the decision rights record. It starts when the team plan opens a person seat. It reads the job requisition and team plan records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record."
export const e7_2_1_7: Element = {
  id: "7.2.1.7", level: 4, parent: E7_2_1,
  pcf_id: 10452,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: JobRequisition, words: "filling an open role" }, {
    items: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    times: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    uses: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which hiring step must wait for another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says what gives way when hiring dates collide" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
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
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
