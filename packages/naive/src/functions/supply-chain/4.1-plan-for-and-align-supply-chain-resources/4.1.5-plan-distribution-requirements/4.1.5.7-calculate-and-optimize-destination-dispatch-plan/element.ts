import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10258, name: "Calculate and optimize destination dispatch plan"
// APQC PCF 8.0, element 10258, definition: "Estimating the timing and duration of the delivery of the inventory from the source to the destination. Plan the logistic details of all the distribution routes and activities."
// Ours, printed from the slots below, name: "Calculate the schedule for sending products to each destination"
// Ours, printed from the slots below, definition: "Calculate the schedule for sending products to each destination, so that everyone and everything sending products to each destination needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the procurement plan record. When each item starts and ends is stated by the procurement plan record. Who and what each item needs is stated by the procurement plan record and the supplier record. What must come before what is stated by the procurement plan record. What gives way when two collide is stated by nothing, because no record says which destination goes first when there is not enough transport. An item is moved only by the decision rights record. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the procurement plan and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_7: Element = {
  id: "4.1.5.7", level: 4, parent: E4_1_5,
  pcf_id: 10258,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ScheduleTemplate, { of: Shipment, words: "sending products to each destination" }, {
    items: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    times: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    order: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which destination goes first when there is not enough transport" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
