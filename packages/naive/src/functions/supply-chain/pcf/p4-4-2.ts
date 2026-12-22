// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_3_2, E4_4, E4_4_2, E4_4_2_3, E4_4_2_5, E4_4_2_5_4 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, OrderTemplate, PerformanceTemplate, ProcessTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { StockCount } from "../../../records/types/stock-count.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InboundPerformanceComputation = owed("inbound-performance", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const InboundPerformance = owed("inbound-performance", "record-type", "a derived record type with no module yet");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const CloseReturnRequest = owed("close-return", "request", "a request kind with no module yet", "close return");
const CustomsDeclarationRequest = owed("customs-declaration", "request", "a request kind with no module yet", "customs declaration");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PurchaseOrderConfirmed = owed("purchase-order-confirmed", "trigger", "an event with no module yet", "a purchase order is confirmed");
const ReturnAuthorised = owed("return-authorised", "trigger", "an event with no module yet", "a return is authorised");

// APQC PCF 8.0, element 20936, name: "Plan and manage inbound material flow"
// APQC PCF 8.0, element 20936, definition: "Creating and executing a strategy for all the internal activities related to the flow/transfer of inbound materials. This process includes planning inbound material receipts, managing inbound material flow, monitoring inbound delivery performance, managing the flow of returned products, controlling the quality of returned parts, and salvaging or repairing returned products. Suggested KPI"
// Ours, printed from the slots below, name: "Run the process for bringing in goods that were bought or sent back"
// Ours, printed from the slots below, definition: "Run the process for bringing in goods that were bought or sent back, so that bringing in goods that were bought or sent back comes out the same way each time, whoever does the work. What starts it is stated by the purchase order record and the return authorisation record. What it takes in is stated by the purchase order record, the supplier record and the return authorisation record. The steps are stated by the process record. The rules it is held to are stated by the supplier contract record and the procurement plan record. What comes out is stated by the shipment record. Whether it goes right is seen from inbound performance, which activity 4.4.2.3 computes. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the purchase order, supplier, supplier contract and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a customs declaration request and a request to close return. It computes inbound performance."
export const e4_4_2: Element = {
  id: "4.4.2", level: 3, parent: E4_4,
  pcf_id: 20936,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "bringing in goods that were bought or sent back" }, {
    start: proposed([{ record: PurchaseOrder }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    uses: proposed([{ record: PurchaseOrder }, { record: Supplier }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: SupplierContract }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ computed: InboundPerformanceComputation, from: E4_4_2_3 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: InboundPerformance, type: "computed", place: "inside", by: InboundPerformanceComputation },
    { record: CustomsDeclarationRequest, type: "stored", place: "inside" },
    { record: CloseReturnRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PurchaseOrderConfirmed },
    { kind: "event", ref: ReturnAuthorised },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10349, name: "Plan inbound material receipts"
// APQC PCF 8.0, element 10349, definition: "Managing the receipts of inbound materials. Create a plan accounting for the materials procured from the source of supply and the materials delivered to the distribution center or the warehouse."
// Ours, printed from the slots below, name: "Set the schedule for each delivery expected from a supplier"
// Ours, printed from the slots below, definition: "Set the schedule for each delivery expected from a supplier, so that everyone and everything each delivery expected from a supplier needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the purchase order record and the shipment record. When each item starts and ends is stated by the shipment record. Who and what each item needs is stated by the shipment record. What must come before what is stated by nothing, because no record says which delivery must arrive before another. What gives way when two collide is stated by nothing, because no record says which delivery waits when two arrive at once. An item is moved only by the purchase order record. It starts when a purchase order is confirmed or a return is authorised. It reads the purchase order and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_1: Element = {
  id: "4.4.2.1", level: 4, parent: E4_4_2,
  pcf_id: 10349,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Shipment, words: "each delivery expected from a supplier" }, {
    items: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    times: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which delivery must arrive before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which delivery waits when two arrive at once" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10350, name: "Manage inbound material flow"
// APQC PCF 8.0, element 10350, definition: "Managing all the internal activities related to the flow/transfer of materials. Manage materials being delivered to distribution center or warehouse. Gauge the time taken for delivery and if the delivery process is on time."
// Ours, printed from the slots below, name: "Follow each order for material on its way from a supplier"
// Ours, printed from the slots below, definition: "Follow each order for material on its way from a supplier, so that what was ordered of material on its way from a supplier arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record. What it costs is stated by the purchase order record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the supplier contract record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment, purchase order, supplier and supplier contract records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a customs declaration request."
export const e4_4_2_2: Element = {
  id: "4.4.2.2", level: 4, parent: E4_4_2,
  pcf_id: 10350,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: PurchaseOrder, words: "material on its way from a supplier" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CustomsDeclarationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10351, name: "Monitor inbound delivery performance"
// APQC PCF 8.0, element 10351, definition: "Overseeing the performance of an inbound delivery system. Check the present delivery system's efficiency, cost effectiveness, and adherence to a delivery schedule."
// Ours, printed from the slots below, name: "Watch the performance of each supplier or carrier that brings material in"
// Ours, printed from the slots below, definition: "Watch the performance of each supplier or carrier that brings material in, so that where each supplier or carrier that brings material in falls short is seen while there is still time to act. What was expected is stated by the purchase order record and the supplier contract record. What happened is stated by the shipment record. How far apart the two are is inbound performance, which activity 4.4.2.3 computes. Why they differ is stated by nothing, because no record says why a delivery came late or short. What is done about it is stated by the supplier record. It starts when the shipment record is written. It reads the shipment, purchase order and supplier contract records. It is held to the function switch record. The supply chain agent performs it. It computes inbound performance."
export const e4_4_2_3: Element = {
  id: "4.4.2.3", level: 4, parent: E4_4_2,
  pcf_id: 10351,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Supplier, words: "each supplier or carrier that brings material in" }, {
    expected: proposed([{ record: PurchaseOrder }, { record: SupplierContract }], TEMPLATE_DRAFT),
    happened: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    gap: proposed({ computed: InboundPerformanceComputation, from: E4_4_2_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a delivery came late or short" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InboundPerformance, type: "computed", place: "inside", by: InboundPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: SupplierContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10352, name: "Manage flow of returned products"
// APQC PCF 8.0, element 10352, definition: "Tracking and taking care of the products that have been internally returned either because of their deficiency or in cases of incorrect delivery."
// Ours, printed from the slots below, name: "Run the process for getting goods back from a customer"
// Ours, printed from the slots below, definition: "Run the process for getting goods back from a customer, so that getting goods back from a customer comes out the same way each time, whoever does the work. What starts it is stated by the return authorisation record. What it takes in is stated by the return authorisation record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record and the support policy record. What comes out is stated by the shipment record. Whether it goes right is seen from the shipment record and the return authorisation record. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the return authorisation and shipment records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_4: Element = {
  id: "4.4.2.4", level: 4, parent: E4_4_2,
  pcf_id: 10352,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ReturnAuthorisation, words: "getting goods back from a customer" }, {
    start: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    uses: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ProcurementPlan }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed([{ record: Shipment }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ReturnAuthorisation, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20109, name: "Manage disposition of returned products"
// APQC PCF 8.0, element 20109, definition: "Determining if a returned product can be salvaged or repaired. Salvage or repair is dependent upon the product, the condition of the product, or the availability of a like item."
// Ours, printed from the slots below, name: "Make and carry out the decision about what becomes of goods that came back"
// Ours, printed from the slots below, definition: "Make and carry out the decision about what becomes of goods that came back, so that the choice about what becomes of goods that came back is made once, by the one who may make it, for reasons that can be read later. The question is stated by the shipment record. What could be chosen is stated by the procurement plan record. The options are judged by the procurement plan record and the quality standard record. What is known about each option is stated by the return authorisation record and the shipment record. Who may decide is stated by the decision rights record. What follows from it is stated by the shipment record and a request to close return that task 4.4.2.5.4 raises. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a request to close return."
export const e4_4_2_5: Element = {
  id: "4.4.2.5", level: 4, parent: E4_4_2,
  pcf_id: 20109,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make and carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ReturnAuthorisation, words: "what becomes of goods that came back" }, {
    question: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    options: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: ProcurementPlan }, { record: QualityStandard }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ReturnAuthorisation }, { record: Shipment }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Shipment }, { request: CloseReturnRequest, raised_by: E4_4_2_5_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CloseReturnRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12708, name: "Determine quality of controlled part"
// APQC PCF 8.0, element 12708, definition: "Implement a checks and balances system to verify that returned parts meet acceptable quality standards to determine appropriate disposition activity."
// Ours, printed from the slots below, name: "Make the assessment of each item that came back"
// Ours, printed from the slots below, definition: "Make the assessment of each item that came back, so that whether each item that came back is good enough is known from evidence, and something is done about it. What is looked at is stated by the shipment record and the return authorisation record. It is held against the quality standard record. The evidence is stated by the return authorisation record. What was found is stated by the shipment record. Who judges is stated by nothing, because no record says who judged an item that came back. What is done about it is stated by the shipment record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_5_1: Element = {
  id: "4.4.2.5.1", level: 5, parent: E4_4_2_5,
  pcf_id: 12708,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ReturnAuthorisation, words: "each item that came back" }, {
    of: proposed([{ record: Shipment }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    found: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record says who judged an item that came back" }, TEMPLATE_DRAFT),
    next: proposed({ record: Shipment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify that returned parts meet acceptable quality standards to determine appropriate disposition activity", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10366, name: "Perform salvage activities"
// APQC PCF 8.0, element 10366, definition: "Executing activities for reinstating the returned products. Present the customer with additional incentives of compensation in case of any defective products delivery or any discrepancy in the product specifications in order to save the order from being permanently returned."
// Ours, printed from the slots below, name: "Run the process for saving usable parts from goods that came back"
// Ours, printed from the slots below, definition: "Run the process for saving usable parts from goods that came back, so that saving usable parts from goods that came back comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record and the quality standard record. What comes out is stated by the shipment record. Whether it goes right is seen from the stock count record. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_5_2: Element = {
  id: "4.4.2.5.2", level: 5, parent: E4_4_2_5,
  pcf_id: 10366,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.56), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "saving usable parts from goods that came back" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ProcurementPlan }, { record: QualityStandard }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("save the order from being permanently returned", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21604, name: "Manage repair/refurbishment"
// APQC PCF 8.0, element 21604, definition: "Administering the reinstatement of the returned product in order to return them back to customers. Repair or remanufacture the defective or ineffective products returned by the customer. Process the delivery of the repaired or remanufactured products back to the customer."
// Ours, printed from the slots below, name: "Run the process for repairing goods that came back"
// Ours, printed from the slots below, definition: "Run the process for repairing goods that came back, so that repairing goods that came back comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record and the return authorisation record. The steps are stated by the process record. The rules it is held to are stated by the quality standard record. What comes out is stated by the shipment record. Whether it goes right is seen from the inspection record. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_5_3: Element = {
  id: "4.4.2.5.3", level: 5, parent: E4_4_2_5,
  pcf_id: 21604,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.63), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "repairing goods that came back" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Shipment }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("return them back to customers", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21605, name: "Return to finished goods inventory"
// APQC PCF 8.0, element 21605, definition: "Moving a returned product back to inventory or stock. Whether a product is sufficient as returned, repaired, or refurbished, moving that product back to inventory for resale or returning to customer is the final step in Manage disposition of returned products."
// Ours, printed from the slots below, name: "Run the process for putting goods that came back into stock again"
// Ours, printed from the slots below, definition: "Run the process for putting goods that came back into stock again, so that putting goods that came back into stock again comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record and the quality standard record. What comes out is stated by the shipment record and a request to close return that task 4.4.2.5.4 raises. Whether it goes right is seen from the stock count record. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a request to close return."
export const e4_4_2_5_4: Element = {
  id: "4.4.2.5.4", level: 5, parent: E4_4_2_5,
  pcf_id: 21605,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.54), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: InventoryItem, words: "putting goods that came back into stock again" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ProcurementPlan }, { record: QualityStandard }], TEMPLATE_DRAFT),
    result: proposed([{ record: Shipment }, { request: CloseReturnRequest, raised_by: E4_4_2_5_4 }], TEMPLATE_DRAFT),
    watched: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CloseReturnRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
