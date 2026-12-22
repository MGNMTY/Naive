// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1_6, E4_4, E4_4_1, E4_4_1_3, E4_4_1_5, E4_4_1_6, E4_4_2, E4_4_2_3, E4_4_3, E4_4_4, E4_4_4_2, E4_4_5_4 } from "./handles.ts";
import { E10_4_8 } from "../../assets/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CostTemplate, DesignTemplate, Governance, MetricTemplate, PolicyTemplate, RequestTemplate, RequirementTemplate, ScheduleTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { StockCount } from "../../../records/types/stock-count.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CarrierPerformanceComputation = owed("carrier-performance", "computation", "a computation with no module yet");
const InboundPerformanceComputation = owed("inbound-performance", "computation", "a computation with no module yet");
const LastMileQualityComputation = owed("last-mile-quality", "computation", "a computation with no module yet");
const TransportCostComputation = owed("transport-cost", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const TransportCost = owed("transport-cost", "record-type", "a derived record type with no module yet");
const MeasuresRequest = owed("measures", "request", "a request kind with no module yet", "measures");
const OutsourcingRequest = owed("outsourcing", "request", "a request kind with no module yet", "outsourcing");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LogisticsAndWarehousingSwitchedOn = owed("logistics-and-warehousing-switched-on", "trigger", "an event with no module yet", "logistics and warehousing switches on");
const SupportPolicyChanged = owed("support-policy-changed", "trigger", "an event with no module yet", "the support policy changes");
const TransportCostCrossedLine = owed("transport-cost-crossed-line", "trigger", "an event with no module yet", "transport cost crosses a line");

// APQC PCF 8.0, element 10338, name: "Provide logistics governance"
// APQC PCF 8.0, element 10338, definition: "Outlining the strategy for managing logistics. Translate customer requirements logistic requirements. Create an efficient logistic network and outsourcing portions of logistics activities. Design a logistics strategy that optimizes transportation costs and schedule. Define key performance indicators."
// Ours, printed from the slots below, name: "Set up the governance of how goods are stored and moved"
// Ours, printed from the slots below, definition: "Set up the governance of how goods are stored and moved, so that decisions about how goods are stored and moved are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the procurement plan record and the policy record. Who holds each decision is stated by the decision rights record. Each decision is held to the support policy record. Whether the rules are kept is seen from transport cost, which activity 4.4.1.5 computes and a measures request that activity 4.4.1.6 raises. A broken rule is answered by nothing, because no record says what follows when a rule on storing or moving goods is broken. The governance itself changes only by the decision rights record. It starts when logistics and warehousing switches on, the support policy changes or transport cost crosses a line. It reads the support policy, production strategy, procurement plan, shipment, supplier and relationship records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan and policy records. It raises an outsourcing request and a measures request. It computes transport cost."
export const e4_4_1: Element = {
  id: "4.4.1", level: 3, parent: E4_4,
  pcf_id: 10338,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: Shipment, words: "how goods are stored and moved" }, {
    decisions: proposed([{ record: ProcurementPlan }, { record: Policy }], TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    watching: proposed([{ computed: TransportCostComputation, from: E4_4_1_5 }, { request: MeasuresRequest, raised_by: E4_4_1_6 }], TEMPLATE_DRAFT),
    remedy: proposed({ none: "no record says what follows when a rule on storing or moving goods is broken" }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: TransportCost, type: "computed", place: "inside", by: TransportCostComputation },
    { record: OutsourcingRequest, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: MeasuresRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LogisticsAndWarehousingSwitchedOn },
    { kind: "event", ref: SupportPolicyChanged },
    { kind: "event", ref: TransportCostCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E4_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E4_1_6,"kind":"control"},{"to":E4_4_4,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E4_4_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_3_4,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10343, name: "Translate customer service requirements into logistics requirements"
// APQC PCF 8.0, element 10343, definition: "Determining the requirements for managing the flow of things between the point of origin and the point of consumption by assessing the service requirements of the customers."
// Ours, printed from the slots below, name: "Write each requirement of a delivery service that keeps what customers are promised"
// Ours, printed from the slots below, definition: "Write each requirement of a delivery service that keeps what customers are promised, so that whoever makes a delivery service that keeps what customers are promised, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the support policy record. What must meet it is stated by the procurement plan record and the supplier record. By when it must hold is stated by the procurement plan record. That it holds is shown by carrier performance, which activity 4.4.4.2 computes. It is changed or dropped only by the decision rights record. It starts when logistics and warehousing switches on, the support policy changes or transport cost crosses a line. It reads the support policy and procurement plan records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan record."
export const e4_4_1_1: Element = {
  id: "4.4.1.1", level: 4, parent: E4_4_1,
  pcf_id: 10343,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.49), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ProcurementPlan, words: "a delivery service that keeps what customers are promised" }, {
    must_hold: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    check: proposed({ computed: CarrierPerformanceComputation, from: E4_4_4_2 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10344, name: "Design logistics network"
// APQC PCF 8.0, element 10344, definition: "Developing a network for logistical activities. Create a network of entities through which materials and information flow, encompassing all related activities associated with the flow of transformation of products."
// Ours, printed from the slots below, name: "Draw up the design of the network of places and carriers that goods pass through"
// Ours, printed from the slots below, definition: "Draw up the design of the network of places and carriers that goods pass through, so that whoever makes the network of places and carriers that goods pass through knows what to make, and it does what it is for once made. What it must do is stated by the procurement plan record. Its parts, and how they fit, are stated by the procurement plan record and the supplier record. How it behaves in use is stated by transport cost, which activity 4.4.1.5 computes. What it must stay within is stated by the production strategy record. Why this was chosen is stated by the procurement plan record. That it works is shown by inbound performance, which activity 4.4.2.3 computes and carrier performance, which activity 4.4.4.2 computes. It is approved only by the decision rights record. It starts when logistics and warehousing switches on, the support policy changes or transport cost crosses a line. It reads the procurement plan, production strategy, supplier and relationship records. It is held to the decision rights record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_4_1_2: Element = {
  id: "4.4.1.2", level: 4, parent: E4_4_1,
  pcf_id: 10344,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProcurementPlan, words: "the network of places and carriers that goods pass through" }, {
    does: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    behaves: proposed({ computed: TransportCostComputation, from: E4_4_1_5 }, TEMPLATE_DRAFT),
    limits: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    why: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    shown_by: proposed([{ computed: InboundPerformanceComputation, from: E4_4_2_3 }, { computed: CarrierPerformanceComputation, from: E4_4_4_2 }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10345, name: "Communicate outsourcing needs"
// APQC PCF 8.0, element 10345, definition: "Conveying outsourcing needs within the organization, with the objective of sourcing the assistance required. Define the portion of logistical activities that can be transferred to outside suppliers. Assess third-party agencies to carefully select the most appropriate agencies for outsourcing. Convey these needs to management or the appropriate authority."
// Ours, printed from the slots below, name: "Raise each request for an outside firm to store or move goods"
// Ours, printed from the slots below, definition: "Raise each request for an outside firm to store or move goods, so that whoever asks for an outside firm to store or move goods gets a fair answer in time. Who asks is stated by an outsourcing request that activity 4.4.1.3 raises. What is asked is stated by an outsourcing request that activity 4.4.1.3 raises. What entitles them to it is stated by the procurement plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the procurement plan record. The answer, and why, is stated by the supplier record. It starts when the procurement plan record is written. It reads the procurement plan and supplier records. It is held to the decision rights record. The supply chain agent performs it. It raises an outsourcing request."
export const e4_4_1_3: Element = {
  id: "4.4.1.3", level: 4, parent: E4_4_1,
  pcf_id: 10345,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.5), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Supplier, words: "an outside firm to store or move goods" }, {
    asker: proposed({ request: OutsourcingRequest, raised_by: E4_4_1_3 }, TEMPLATE_DRAFT),
    asked: proposed({ request: OutsourcingRequest, raised_by: E4_4_1_3 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    answer: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OutsourcingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10346, name: "Develop and maintain delivery service policy"
// APQC PCF 8.0, element 10346, definition: "Establishing rules and regulations, as well as the terms and conditions regarding the delivery of service by the company. Develop a delivery plan that specifies what, how, when, and in which way to deliver services to the customer."
// Ours, printed from the slots below, name: "Write and keep up the policy on how, when and where orders are delivered"
// Ours, printed from the slots below, definition: "Write and keep up the policy on how, when and where orders are delivered, so that every case of how, when and where orders are delivered is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from carrier performance, which activity 4.4.4.2 computes and last mile quality, which activity 4.4.5.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the procurement plan record is written. It reads the support policy and procurement plan records. It is held to the decision rights record. The supply chain agent performs it. It writes the policy record."
export const e4_4_1_4: Element = {
  id: "4.4.1.4", level: 4, parent: E4_4_1,
  pcf_id: 10346,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Shipment, words: "how, when and where orders are delivered" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ computed: CarrierPerformanceComputation, from: E4_4_4_2 }, { computed: LastMileQualityComputation, from: E4_4_5_4 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 10348, name: "Define key performance measures"
// APQC PCF 8.0, element 10348, definition: "Establishing measures for evaluating the performance of the logistics strategy of the organization. Establish key performance indicators, including the logistics performance index, delivery in full, and delivery on time."
// Ours, printed from the slots below, name: "Define each metric of the storing and moving of goods"
// Ours, printed from the slots below, definition: "Define each metric of the storing and moving of goods, so that how the storing and moving of goods is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by a measures request that activity 4.4.1.6 raises. What is measured is stated by the shipment record and the stock count record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record fixes the first reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the procurement plan record is written or the policy record is written. It reads the procurement plan and policy records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a measures request."
export const e4_4_1_6: Element = {
  id: "4.4.1.6", level: 4, parent: E4_4_1,
  pcf_id: 10348,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Shipment, words: "the storing and moving of goods" }, {
    question: proposed({ request: MeasuresRequest, raised_by: E4_4_1_6 }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Shipment }, { record: StockCount }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record fixes the first reading later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MeasuresRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16905, name: "Define reverse logistics strategy"
// APQC PCF 8.0, element 16905, definition: "Establish a strategy that includes rules and regulations for the physical handling, information processing, and disposition of product and packaging returned by the buyer to the seller or an intermediary. Include return approval, transportation coordination, advance communication, product tracking, receipt, disposition of the return, and processing warranty claims in the strategy."
// Ours, printed from the slots below, name: "Settle the strategy for goods that customers send back"
// Ours, printed from the slots below, definition: "Settle the strategy for goods that customers send back, so that the separate choices about goods that customers send back pull the same way. The goal it serves is stated by the support policy record. What stands in the way is stated by the return authorisation record. The approach chosen is stated by the procurement plan record. What it chooses not to do is stated by the procurement plan record. Why it should work is stated by the return authorisation record. Whether it works is seen from the return authorisation record and the shipment record. It is settled, and changed, only by the decision rights record. It starts when logistics and warehousing switches on, the support policy changes or transport cost crosses a line. It reads the procurement plan and support policy records. It is held to the decision rights record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_4_1_7: Element = {
  id: "4.4.1.7", level: 4, parent: E4_4_1,
  pcf_id: 16905,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: ReturnAuthorisation, words: "goods that customers send back" }, {
    end: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    approach: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    progress: proposed([{ record: ReturnAuthorisation }, { record: Shipment }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
