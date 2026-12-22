// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_1, E4_1_8, E4_1_8_3, E4_2_5_4, E4_3_1, E4_3_2, E4_3_3, E4_3_3_5 } from "./handles.ts";
import { E10_2_4 } from "../../assets/pcf/handles.ts";
import { E13_1_4, E13_6_5 } from "../../capabilities/pcf/handles.ts";
import { E8_5_5, E8_6_5, E8_7_3, E8_7_6 } from "../../it/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, GoalTemplate, ProcessTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { Venture } from "../../../records/types/venture.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DeliveredQualityComputation = owed("delivered-quality", "computation", "a computation with no module yet");
const NonconformanceTrendComputation = owed("nonconformance-trend", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const QualitySpecificationDocument = owed("quality-specification", "document-kind", "a document kind with no module yet", "quality specification");
const NonconformanceTrend = owed("nonconformance-trend", "record-type", "a derived record type with no module yet");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");
const SendSpecificationRequest = owed("send-specification", "request", "a request kind with no module yet", "send specification");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BillOfMaterialsApproved = owed("bill-of-materials-approved", "trigger", "an event with no module yet", "a bill of materials is approved");
const NonconformanceTrendCrossedLine = owed("nonconformance-trend-crossed-line", "trigger", "an event with no module yet", "a non-conformance trend crosses a line");
const ProductApproved = owed("product-approved", "trigger", "an event with no module yet", "a product is approved");
const QualitySupportCasesCrossedLine = owed("quality-support-cases-crossed-line", "trigger", "an event with no module yet", "quality support cases cross a line");

// APQC PCF 8.0, element 10368, name: "Develop quality standards and procedures"
// APQC PCF 8.0, element 10368, definition: "Developing standards and procedures for maintaining the quality of products/services. Establish desired quality targets. Create standardized procedures for the quality. Ensure quality specifications are effectively communicated."
// Ours, printed from the slots below, name: "Develop each requirement of a product that is good enough to sell"
// Ours, printed from the slots below, definition: "Develop each requirement of a product that is good enough to sell, so that whoever makes a product that is good enough to sell, and whoever checks it, mean the same thing by done. What must hold is stated by the quality standard record. Where it comes from is stated by the product record, the obligation record and the support case record. What must meet it is stated by the product record and the inventory item record. By when it must hold is stated by nothing, because the standard must hold from the day it is accepted, with no later date. That it holds is shown by the inspection record. It is changed or dropped only by the decision rights record. Its other object is the process for checking that a product is good enough to sell, so that checking that a product is good enough to sell comes out the same way each time, whoever does the work. What starts it is stated by the lot record and the shipment record. What it takes in is stated by the lot record and the inventory item record. The steps are stated by the quality standard record. The rules it is held to are stated by the obligation record and the quality standard record. What comes out is stated by the inspection record. Whether it goes right is seen from nonconformance trend, which activity 4.3.3.5 computes. Who answers for it is stated by nothing, because no record names who answers for testing. It starts when a product is approved, a bill of materials is approved, a non-conformance trend crosses a line or quality support cases cross a line. It reads the product, bill of materials, inventory item, support case, obligation and nonconformance trend records. It is held to the function switch and obligation records. The supply chain agent performs it. It writes the quality standard record. It raises a request to send specification. It compiles quality specification."
export const e4_1_8: Element = {
  id: "4.1.8", level: 3, parent: E4_1,
  pcf_id: 10368,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Product, words: "a product that is good enough to sell" }, {
    must_hold: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Product }, { record: Obligation }, { record: SupportCase }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Product }, { record: InventoryItem }], TEMPLATE_DRAFT),
    due: proposed({ none: "the standard must hold from the day it is accepted, with no later date" }, TEMPLATE_DRAFT),
    check: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Inspection, words: "checking that a product is good enough to sell" }, {
      start: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
      uses: proposed([{ record: Lot }, { record: InventoryItem }], TEMPLATE_DRAFT),
      steps: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
      rules: proposed([{ record: Obligation }, { record: QualityStandard }], TEMPLATE_DRAFT),
      result: proposed({ record: Inspection }, TEMPLATE_DRAFT),
      watched: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
      owner: proposed({ none: "no record names who answers for testing" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityStandard, type: "stored", place: "inside" },
    { record: QualitySpecificationDocument, type: "compiled", place: "inside" },
    { record: SendSpecificationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: NonconformanceTrend, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: Obligation, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductApproved },
    { kind: "event", ref: BillOfMaterialsApproved },
    { kind: "event", ref: NonconformanceTrendCrossedLine },
    { kind: "event", ref: QualitySupportCasesCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E4_3_1,"kind":"control"},{"to":E4_3_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E13_6_5,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 10371, name: "Establish quality targets"
// APQC PCF 8.0, element 10371, definition: "Defining specific qualitative and quantitative target figures."
// Ours, printed from the slots below, name: "Set each goal for the quality of each product and key material"
// Ours, printed from the slots below, definition: "Set each goal for the quality of each product and key material, so that everyone working on the quality of each product and key material can tell what is meant to become true, and whether it has. What is true once it is met is stated by the quality standard record. The figure that shows it is stated by the quality standard record. The date it is meant for is stated by nothing, because a quality target holds from the day it is accepted, with no later date to reach it by. Who answers for it is stated by nothing, because no record names who answers for a quality target. The larger goal it serves is stated by the production strategy record and the obligation record. It is set, and changed, only by the decision rights record. It starts when a product is approved, a bill of materials is approved, a non-conformance trend crosses a line or quality support cases cross a line. It reads the product, bill of materials, support case, obligation and nonconformance trend records. It is held to the obligation record. The supply chain agent performs it. It writes the quality standard record."
export const e4_1_8_1: Element = {
  id: "4.1.8.1", level: 4, parent: E4_1_8,
  pcf_id: 10371,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Product, words: "the quality of each product and key material" }, {
    true_when: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    measure: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    due: proposed({ none: "a quality target holds from the day it is accepted, with no later date to reach it by" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for a quality target" }, TEMPLATE_DRAFT),
    serves: proposed([{ record: ProductionStrategy }, { record: Obligation }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityStandard, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: NonconformanceTrend, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10372, name: "Develop standard testing procedures"
// APQC PCF 8.0, element 10372, definition: "Creating standard procedures for testing the quality of products/services. Describe the steps of key processes to help ensure consistent and quality output. Define the routine instructions for performing the quality testing activity."
// Ours, printed from the slots below, name: "Develop the process for testing each product and key material against its quality targets"
// Ours, printed from the slots below, definition: "Develop the process for testing each product and key material against its quality targets, so that testing each product and key material against its quality targets comes out the same way each time, whoever does the work. What starts it is stated by the lot record and the shipment record. What it takes in is stated by the lot record and the inventory item record. The steps are stated by the quality standard record. The rules it is held to are stated by the obligation record and the quality standard record. What comes out is stated by the inspection record. Whether it goes right is seen from nonconformance trend, which activity 4.3.3.5 computes. Who answers for it is stated by nothing, because no record names who answers for testing. It starts when a product is approved, a bill of materials is approved, a non-conformance trend crosses a line or quality support cases cross a line. It reads the quality standard and inventory item records. It is held to the obligation record. The supply chain agent performs it. It writes the quality standard record."
export const e4_1_8_2: Element = {
  id: "4.1.8.2", level: 4, parent: E4_1_8,
  pcf_id: 10372,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: QualityStandard, words: "testing each product and key material against its quality targets" }, {
    start: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Lot }, { record: InventoryItem }], TEMPLATE_DRAFT),
    steps: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: QualityStandard }], TEMPLATE_DRAFT),
    result: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    watched: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for testing" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityStandard, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10373, name: "Communicate quality specifications"
// APQC PCF 8.0, element 10373, definition: "Communicating the desired quality specifications to the manufacturing units, as well as the distribution centers, to avoid any misunderstanding or misinterpretation."
// Ours, printed from the slots below, name: "Send the communication about the quality each supplier must meet"
// Ours, printed from the slots below, definition: "Send the communication about the quality each supplier must meet, so that the people the quality each supplier must meet matters to know what they need to know, in time to use it. Whom it is for is stated by the supplier record. What it says is stated by the quality specification record. In whose name it is sent is stated by the venture record. Where and when it reaches them is stated by a request to send specification that activity 4.1.8.3 raises. What it changed is seen from delivered quality, which activity 4.2.5.4 computes. It goes out only once approved by the decision rights record. It starts when the quality standard record is written. It reads the quality standard and inventory item records. It is held to the function switch and obligation records. The supply chain agent performs it. It raises a request to send specification. It compiles quality specification."
export const e4_1_8_3: Element = {
  id: "4.1.8.3", level: 4, parent: E4_1_8,
  pcf_id: 10373,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Supplier, words: "the quality each supplier must meet" }, {
    audience: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    message: proposed({ record: QualitySpecificationDocument }, TEMPLATE_DRAFT),
    sender: proposed({ record: Venture }, TEMPLATE_DRAFT),
    channel: proposed({ request: SendSpecificationRequest, raised_by: E4_1_8_3 }, TEMPLATE_DRAFT),
    effect: proposed({ computed: DeliveredQualityComputation, from: E4_2_5_4 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualitySpecificationDocument, type: "compiled", place: "inside" },
    { record: SendSpecificationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
