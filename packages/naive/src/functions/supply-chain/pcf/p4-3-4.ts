// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_3, E4_3_4, E4_3_4_2 } from "./handles.ts";
import { E13_3_3, E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E6_3_2, E6_4_3, E6_4_4 } from "../../customer-service/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, InformationTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LotTraceComputation = owed("lot-trace", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const LotNumberingDecision = owed("lot-numbering", "decision", "a decision kind with no module yet", "lot numbering");
const LotTrace = owed("lot-trace", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const IncomingLotTracingSwitchedOn = owed("incoming-lot-tracing-switched-on", "trigger", "an event with no module yet", "incoming lot tracing first switches on");
const LotCreated = owed("lot-created", "trigger", "an event with no module yet", "a lot is created");
const ProductionSwitchedOn = owed("production-switched-on", "trigger", "an event with no module yet", "production first switches on");
const RecallTraceRequested = owed("recall-trace-requested", "trigger", "a request with no module yet", "a recall asks where units went");

// APQC PCF 8.0, element 10370, name: "Maintain production records and manage lot traceability"
// APQC PCF 8.0, element 10370, definition: "Perpetuating the production records by systematically documenting and using it to ensure the effective management of lots. Determine the lot numbering system and its use. (The lot number enables tracking of the constituent parts, as well as labor and equipment records involved in the manufacturing of a product. It enables manufacturers and to perform quality control checks, calculate expiration dates, and issue corrections of their production output.)"
// Ours, printed from the slots below, name: "Keep the information about how each lot was made and where it went"
// Ours, printed from the slots below, definition: "Keep the information about how each lot was made and where it went, so that anyone who may see it can rely on what is on record about how each lot was made and where it went. What it says is stated by the production order record and the lot record. Where it comes from is stated by the production order record, the purchase order record and the shipment record. What it is used for is stated by the recall record. That it is right is shown by lot trace, which activity 4.3.4.2 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when production first switches on, incoming lot tracing first switches on, a lot is created or a recall asks where units went. It reads the production order, purchase order, shipment, inspection, recall and obligation records. It is held to the function switch and obligation records. The founder performs it. It writes the lot record. It records the lot numbering decision. It computes lot trace."
export const e4_3_4: Element = {
  id: "4.3.4", level: 3, parent: E4_3,
  pcf_id: 10370,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Lot, words: "how each lot was made and where it went" }, {
    holds: proposed([{ record: ProductionOrder }, { record: Lot }], TEMPLATE_DRAFT),
    source: proposed([{ record: ProductionOrder }, { record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Recall }, TEMPLATE_DRAFT),
    correct: proposed({ computed: LotTraceComputation, from: E4_3_4_2 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Lot, type: "stored", place: "inside" },
    { record: LotNumberingDecision, type: "stored", place: "inside" },
    { record: LotTrace, type: "computed", place: "inside", by: LotTraceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Inspection, place: "inside" },
    { record: Recall, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: Obligation, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductionSwitchedOn },
    { kind: "event", ref: IncomingLotTracingSwitchedOn },
    { kind: "event", ref: LotCreated },
    { kind: "request", ref: RecallTraceRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the effective management of lots", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E6_3_2,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E6_4_3,"kind":"input"},{"to":E6_4_4,"kind":"input"},{"to":E13_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10376, name: "Determine lot numbering system"
// APQC PCF 8.0, element 10376, definition: "Allotting an identification number to a particular quantity or lot of material manufactured. Assign lot numbers on the basis of specific production units, material similarity, etc. Place lot numbers on the outside of packaging."
// Ours, printed from the slots below, name: "Make the decision about how lots are numbered"
// Ours, printed from the slots below, definition: "Make the decision about how lots are numbered, so that the choice about how lots are numbered is made once, by the one who may make it, for reasons that can be read later. The question is stated by the lot numbering decision. What could be chosen is stated by the lot numbering decision. The options are judged by the obligation record. What is known about each option is stated by the lot numbering decision. Who may decide is stated by the decision rights record. What follows from it is stated by the lot record. It starts when production first switches on, incoming lot tracing first switches on, a lot is created or a recall asks where units went. It reads the obligation record. It is held to the obligation record. The founder performs it. It records the lot numbering decision."
export const e4_3_4_1: Element = {
  id: "4.3.4.1", level: 4, parent: E4_3_4,
  pcf_id: 10376,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Lot, words: "how lots are numbered" }, {
    question: proposed({ decision: LotNumberingDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: LotNumberingDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed({ decision: LotNumberingDecision }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Lot }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LotNumberingDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10377, name: "Determine lot use"
// APQC PCF 8.0, element 10377, definition: "Identifying the use of production lots. Define where, how, and when to use a specific production lot."
// Ours, printed from the slots below, name: "Make the decision about where, how and when each lot may be used"
// Ours, printed from the slots below, definition: "Make the decision about where, how and when each lot may be used, so that the choice about where, how and when each lot may be used is made once, by the one who may make it, for reasons that can be read later. The question is stated by the lot record. What could be chosen is stated by the lot record. The options are judged by the obligation record and the recall record. What is known about each option is stated by the inspection record, the production order record and the purchase order record. Who may decide is stated by the decision rights record. What follows from it is stated by the lot record and lot trace, which activity 4.3.4.2 computes. It starts when the lot numbering decision is taken. It reads the lot, lot numbering, production order, purchase order, shipment, inspection and recall records. It is held to the obligation record. The founder performs it. It writes the lot record. It computes lot trace."
export const e4_3_4_2: Element = {
  id: "4.3.4.2", level: 4, parent: E4_3_4,
  pcf_id: 10377,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Lot, words: "where, how and when each lot may be used" }, {
    question: proposed({ record: Lot }, TEMPLATE_DRAFT),
    options: proposed({ record: Lot }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Obligation }, { record: Recall }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Inspection }, { record: ProductionOrder }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Lot }, { computed: LotTraceComputation, from: E4_3_4_2 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Lot, type: "stored", place: "inside" },
    { record: LotTrace, type: "computed", place: "inside", by: LotTraceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lot, place: "inside" },
    { record: LotNumberingDecision, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Inspection, place: "inside" },
    { record: Recall, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
