import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4, E13_3_2, E13_7_3 } from "../../../capabilities/handles.ts";
import { E7_7_7 } from "../../../human-capital/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_2_1 } from "../../../service-delivery/handles.ts";
import { FunctionSwitchControl, LastMileQuality, LastMileQualityComputation, ShiftScheduleRequest, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4_4, E4_4_5_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const LastMileDeliveryNeeded = owed("last-mile-delivery-needed", "trigger", "an event with no module yet", "an outbound shipment needs last mile delivery");

// APQC PCF 8.0, element 21617, name: "Deliver last mile delivery services"
// APQC PCF 8.0, element 21617, definition: "Validating specific service requirements for individual customers. Determine and schedule resource to fulfill these requirements. Provide service to specific individual customers. Ensure the quality of service delivery."
// Ours, printed from the slots below, name: "Run the process for a door delivery from request to feedback"
// Ours, printed from the slots below, definition: "Run the process for a door delivery from request to feedback, so that a door delivery from request to feedback comes out the same way each time, whoever does the work. What starts it is stated by the sales order record. What it takes in is stated by the supplier record and the shift schedule record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the shipment record. Whether it goes right is seen from last mile quality, which activity 4.4.5.4 computes. Who answers for it is stated by the process record. It starts when an outbound shipment needs last mile delivery. It reads the sales order, support case, supplier and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a shift schedule request. It computes last mile quality."
export const e4_4_5: Element = {
  id: "4.4.5", level: 3, parent: E4_4,
  pcf_id: 21617,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "a door delivery from request to feedback" }, {
    start: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Supplier }, { record: ShiftSchedule }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation },
    { record: ShiftScheduleRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: LastMileDeliveryNeeded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill these requirements", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E5_2_1,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_1_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
