import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PlanTemplate, ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ShiftScheduleRequest, SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_2, E4_4_5_2_1 } from "../../../../handles.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ShiftSchedule } from "../../../../../../records/types/shift-schedule.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 21623, name: "Create resourcing plan and schedule"
// APQC PCF 8.0, element 21623, definition: "Developing a plan for sourcing and deploying the resources required to fulfill customer service needs. Document a detailed summary of all types of resources (equipment, finance, personnel, time, etc.) required to complete customer service requests and procure these resources. Identify and assess various sources in order to effectively create a resourcing plan."
// Ours, printed from the slots below, name: "Draw up the plan for giving each door delivery a driver or a courier"
// Ours, printed from the slots below, definition: "Draw up the plan for giving each door delivery a driver or a courier, so that those who work on giving each door delivery a driver or a courier reach one result by a date, and each knows their part. The result it is meant to reach is stated by the shipment record. The work that gets there is stated by the shipment record. Who does each part is stated by the shift schedule record and the shipment record. By when each part is done is stated by the shipment record. The money and hours it may use are stated by the shipment record. What it takes for granted is stated by nothing, because no record says what the plan for drivers and couriers takes for granted. Whether it is on course is seen from the shift schedule record. It is approved only by the decision rights record. Its other object is the schedule for each driver's shift, so that everyone and everything each driver's shift needs is there at the right time, and nothing is booked twice. What is scheduled is stated by a shift schedule request that task 4.4.5.2.1 raises. When each item starts and ends is stated by the shift schedule record. Who and what each item needs is stated by the shift schedule record. What must come before what is stated by nothing, because no record says which shift must come before another. What gives way when two collide is stated by the shift schedule record. An item is moved only by the shift schedule record. It starts when an outbound shipment needs last mile delivery. It reads the shipment and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a shift schedule request."
export const e4_4_5_2_1: Element = {
  id: "4.4.5.2.1", level: 5, parent: E4_4_5_2,
  pcf_id: 21623,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ShiftSchedule, words: "giving each door delivery a driver or a courier" }, {
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    work: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    who: proposed([{ record: ShiftSchedule }, { record: Shipment }], TEMPLATE_DRAFT),
    dates: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    cost: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for drivers and couriers takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ScheduleTemplate, { of: ShiftSchedule, words: "each driver's shift" }, {
      items: proposed({ request: ShiftScheduleRequest, raised_by: E4_4_5_2_1 }, TEMPLATE_DRAFT),
      times: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      uses: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      order: proposed({ none: "no record says which shift must come before another" }, TEMPLATE_DRAFT),
      clash: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: ShiftScheduleRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill customer service needs", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
