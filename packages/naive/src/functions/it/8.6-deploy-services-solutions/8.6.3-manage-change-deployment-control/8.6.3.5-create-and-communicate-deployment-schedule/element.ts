import { E8_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentScheduleDocument, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ItCalendarEntry } from "../../../../../records/types/it-calendar-entry.record.ts";

// APQC PCF 8.0, element 20845, name: "Create and communicate deployment schedule"
// APQC PCF 8.0, element 20845, definition: "Defining and communicating the schedule for implementation to related stakeholders and functions."
// Ours, printed from the slots below, name: "Write and send the schedule for every planned IT change"
// Ours, printed from the slots below, definition: "Write and send the schedule for every planned IT change, so that everyone and everything every planned IT change needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the change request record. When each item starts and ends is stated by the deployment schedule record. Who and what each item needs is stated by the configuration item record and the team plan record. What must come before what is stated by the change request record. What gives way when two collide is stated by nothing, because no record says which IT change waits when two want the same hours. An item is moved only by the delegation record. It starts when the change request record is written. It reads the change request record. It is held to the publication policy and delegation records. The IT agent performs it. It writes the it calendar entry record. It compiles deployment schedule."
export const e8_6_3_5: Element = {
  id: "8.6.3.5", level: 4, parent: E8_6_3,
  pcf_id: 20845,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("write and send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ChangeRequest, words: "every planned IT change" }, {
    items: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    times: proposed({ record: DeploymentScheduleDocument }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ConfigurationItem }, { record: TeamPlan }], TEMPLATE_DRAFT),
    order: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which IT change waits when two want the same hours" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeploymentScheduleDocument, type: "compiled", place: "inside" }, { record: ItCalendarEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled", "stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangeRequest, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
