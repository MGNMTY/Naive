import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ShiftScheduleRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_5, E4_4_5_2_1 } from "../../../handles.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 21622, name: "Identify and schedule resources to meet last mile delivery requirements"
// APQC PCF 8.0, element 21622, definition: "Determining and scheduling the resources required to fulfill customer service requirements. Create a detailed schedule about the service orders and development of these service orders."
// Ours, printed from the slots below, name: "Find and book the resources for bringing goods to customers' doors"
// Ours, printed from the slots below, definition: "Find and book the resources for bringing goods to customers' doors, so that the work of bringing goods to customers' doors is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the shipment record. What is there is stated by the shift schedule record and the supplier record. When it is needed is stated by the shipment record. Where it comes from is stated by the shift schedule record and the supplier record. What it costs is stated by the shipment record. What happens when there is not enough is stated by a shift schedule request that task 4.4.5.2.1 raises. It starts when an outbound shipment needs last mile delivery. It reads the shipment and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a shift schedule request."
export const e4_4_5_2: Element = {
  id: "4.4.5.2", level: 4, parent: E4_4_5,
  pcf_id: 21622,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("find and book", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Shipment, words: "bringing goods to customers' doors" }, {
    what: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    have: proposed([{ record: ShiftSchedule }, { record: Supplier }], TEMPLATE_DRAFT),
    when: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    from: proposed([{ record: ShiftSchedule }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed({ request: ShiftScheduleRequest, raised_by: E4_4_5_2_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  purpose: proposed("to fulfill customer service requirements", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
