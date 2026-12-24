import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate, ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent, TransportCost, TransportCostComputation } from "../../../../shared/owed.ts";
import { E4_4_1, E4_4_1_5 } from "../../../handles.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10347, name: "Optimize transportation schedules and costs"
// APQC PCF 8.0, element 10347, definition: "Optimizing the schedule and costs of transportation services. Design a logistics strategy by strategically creating delivery routes and systems, which optimizes the overall transportation schedules and costs. Evaluate different transportation sources in order to select the most appropriate and cost-effective sources."
// Ours, printed from the slots below, name: "Work out and improve the cost of moving goods from place to place"
// Ours, printed from the slots below, definition: "Work out and improve the cost of moving goods from place to place, so that the business knows what moving goods from place to place really takes, and whether it is worth it. The amount is stated by transport cost, which activity 4.4.1.5 computes. What makes it go up or down is stated by the shipment record. What it buys is stated by the shipment record. What it is charged to is stated by the ledger account record. What is done about it is stated by the procurement plan record. Its other object is the schedule for each route goods travel, so that everyone and everything each route goods travel needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the shipment record. When each item starts and ends is stated by transport cost, which activity 4.4.1.5 computes. Who and what each item needs is stated by the shipment record and the supplier record. What must come before what is stated by nothing, because no record says which leg of a route must come before another. What gives way when two collide is stated by nothing, because no record says which load gives way when two need the same carrier. An item is moved only by the permission record. It starts when the procurement plan record is written. It reads the shipment, supplier and procurement plan records. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes transport cost."
export const e4_4_1_5: Element = {
  id: "4.4.1.5", level: 4, parent: E4_4_1,
  pcf_id: 10347,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out and improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Shipment, words: "moving goods from place to place" }, {
    amount: proposed({ computed: TransportCostComputation, from: E4_4_1_5 }, TEMPLATE_DRAFT),
    cause: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    buys: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ScheduleTemplate, { of: Shipment, words: "each route goods travel" }, {
      items: proposed({ record: Shipment }, TEMPLATE_DRAFT),
      times: proposed({ computed: TransportCostComputation, from: E4_4_1_5 }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Shipment }, { record: Supplier }], TEMPLATE_DRAFT),
      order: proposed({ none: "no record says which leg of a route must come before another" }, TEMPLATE_DRAFT),
      clash: proposed({ none: "no record says which load gives way when two need the same carrier" }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: TransportCost, type: "computed", place: "inside", by: TransportCostComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
