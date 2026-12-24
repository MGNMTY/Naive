import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_3_3, E13_7_3, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E6_3_2, E6_4_3, E6_4_4 } from "../../../customer-service/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InformationTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { Founder, FunctionSwitchControl, LotNumberingDecision, LotTrace, LotTraceComputation } from "../../../shared/owed.ts";
import { E4, E4_3, E4_3_4_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Inspection } from "../../../../records/types/inspection.record.ts";
import { Lot } from "../../../../records/types/lot.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";

const ProductionSwitchedOn = owed("production-switched-on", "trigger", "an event with no module yet", "production first switches on");
const IncomingLotTracingSwitchedOn = owed("incoming-lot-tracing-switched-on", "trigger", "an event with no module yet", "incoming lot tracing first switches on");
const LotCreated = owed("lot-created", "trigger", "an event with no module yet", "a lot is created");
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
