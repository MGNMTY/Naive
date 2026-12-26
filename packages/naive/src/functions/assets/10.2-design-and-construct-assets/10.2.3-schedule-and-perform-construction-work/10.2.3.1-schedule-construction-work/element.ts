import { E10_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";

// APQC PCF 8.0, element 19230, name: "Schedule construction work"
// APQC PCF 8.0, element 19230, definition: "Defining a timetable for which to execute the construction of the asset."
// Ours, printed from the slots below, name: "Set the schedule for the work of a build"
// Ours, printed from the slots below, definition: "Set the schedule for the work of a build, so that everyone and everything the work of a build needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the construction plan record. When each item starts and ends is stated by the construction plan record. Who and what each item needs is stated by the construction plan record. What must come before what is stated by the construction plan record and the permit record. What gives way when two collide is stated by nothing, because no record says which job gives way when two need the same day. An item is moved only by the decision rights record. It starts when the build is approved and its permits are issued. It reads the construction plan and permit records. It is held to the permit record. The assets agent performs it. It writes the construction plan record."
export const e10_2_3_1: Element = {
  id: "10.2.3.1", level: 4, parent: E10_2_3,
  pcf_id: 19230,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ConstructionPlan, words: "the work of a build" }, {
    items: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    times: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    order: proposed([{ record: ConstructionPlan }, { record: Permit }], TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which job gives way when two need the same day" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
