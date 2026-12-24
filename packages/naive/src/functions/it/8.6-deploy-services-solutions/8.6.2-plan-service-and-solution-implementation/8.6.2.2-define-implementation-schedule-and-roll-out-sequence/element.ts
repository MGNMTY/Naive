import { E8_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20834, name: "Define implementation schedule and roll-out sequence"
// APQC PCF 8.0, element 20834, definition: "Defining the schedule for implementation of change. Plan and carry out a process or procedure to implement the predefined changes."
// Ours, printed from the slots below, name: "Set the schedule for taking one IT change to each group of users in turn"
// Ours, printed from the slots below, definition: "Set the schedule for taking one IT change to each group of users in turn, so that everyone and everything taking one IT change to each group of users in turn needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the change request record. When each item starts and ends is stated by the change request record. Who and what each item needs is stated by the team plan record. What must come before what is stated by the change request record. What gives way when two collide is stated by nothing, because no record says which IT change waits when two want the same hours. An item is moved only by the delegation record. It starts when a change is raised. It reads the change request, service and team plan records. The IT agent performs it. It writes the change request record."
export const e8_6_2_2: Element = {
  id: "8.6.2.2", level: 4, parent: E8_6_2,
  pcf_id: 20834,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ChangeRequest, words: "taking one IT change to each group of users in turn" }, {
    items: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    times: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    uses: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    order: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which IT change waits when two want the same hours" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Service, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
