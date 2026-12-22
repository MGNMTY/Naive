// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_3, E4_3_4 } from "./handles.ts";
import { E13_3_3, E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E6_3_2, E6_4_3, E6_4_4 } from "../../customer-service/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { LotTraceComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { LotNumberingDecision } from "../../metamodel/owed-decisions.ts";
import { LotTrace } from "../../metamodel/owed-records.ts";
import { Founder } from "../../metamodel/owed-roles.ts";
import { IncomingLotTracingSwitchedOn, LotCreated, ProductionSwitchedOn, RecallTraceRequested } from "../../metamodel/owed-triggers.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10370, name: "Maintain production records and manage lot traceability"
// APQC PCF 8.0, element 10370, definition: "Perpetuating the production records by systematically documenting and using it to ensure the effective management of lots. Determine the lot numbering system and its use. (The lot number enables tracking of the constituent parts, as well as labor and equipment records involved in the manufacturing of a product. It enables manufacturers and to perform quality control checks, calculate expiration dates, and issue corrections of their production output.)"
export const e4_3_4: Element = {
  id: "4.3.4", level: 3, parent: E4_3,
  pcf_id: 10370,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the effective management of lots", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E6_3_2,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E6_4_3,"kind":"input"},{"to":E6_4_4,"kind":"input"},{"to":E13_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10376, name: "Determine lot numbering system"
// APQC PCF 8.0, element 10376, definition: "Allotting an identification number to a particular quantity or lot of material manufactured. Assign lot numbers on the basis of specific production units, material similarity, etc. Place lot numbers on the outside of packaging."
export const e4_3_4_1: Element = {
  id: "4.3.4.1", level: 4, parent: E4_3_4,
  pcf_id: 10376,
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LotNumberingDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10377, name: "Determine lot use"
// APQC PCF 8.0, element 10377, definition: "Identifying the use of production lots. Define where, how, and when to use a specific production lot."
export const e4_3_4_2: Element = {
  id: "4.3.4.2", level: 4, parent: E4_3_4,
  pcf_id: 10377,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
