import { E10_3_1, E10_3_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MaintenanceForecast, MaintenanceForecastComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";

// APQC PCF 8.0, element 10968, name: "Integrate preventive maintenance into operations schedule"
// APQC PCF 8.0, element 10968, definition: "Devising a methodology and procedure for assimilating the works of planned maintenance into the schedule scheme for the processing of finished products that utilizes the same machinery."
// Ours, printed from the slots below, name: "Set the schedule for planned servicing, fitted around the daily work"
// Ours, printed from the slots below, definition: "Set the schedule for planned servicing, fitted around the daily work, so that everyone and everything planned servicing, fitted around the daily work needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the maintenance plan record. When each item starts and ends is stated by the maintenance plan record. Who and what each item needs is stated by the maintenance plan record. What must come before what is stated by maintenance forecast, which activity 10.3.1.2 computes. What gives way when two collide is stated by nothing, because no record says which gives way when servicing and daily work need the same machine. An item is moved only by the decision rights record. It starts when the maintenance forecast record is written. It reads the maintenance plan and maintenance forecast records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record."
export const e10_3_1_4: Element = {
  id: "10.3.1.4", level: 4, parent: E10_3_1,
  pcf_id: 10968,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: MaintenancePlan, words: "planned servicing, fitted around the daily work" }, {
    items: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    times: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    order: proposed({ computed: MaintenanceForecastComputation, from: E10_3_1_2 }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which gives way when servicing and daily work need the same machine" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: MaintenanceForecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
