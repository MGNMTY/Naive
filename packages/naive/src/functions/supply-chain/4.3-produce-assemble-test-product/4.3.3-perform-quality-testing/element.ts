import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4, E13_1_5, E13_3_2, E13_3_3, E13_4_4, E13_7_3, E13_8_10, E13_8_11, E13_8_3, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_4_4 } from "../../../external-relationships/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { CorrectiveActionRequest, FunctionSwitchControl, NoResultReportedFromEquipmentPastItsCalibrationDateControl, NonconformanceTrend, NonconformanceTrendComputation, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4, E4_3, E4_3_3_6, E4_3_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Inspection } from "../../../../records/types/inspection.record.ts";
import { Lot } from "../../../../records/types/lot.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { QualityStandard } from "../../../../records/types/quality-standard.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const LotProduced = owed("lot-produced", "trigger", "an event with no module yet", "a lot is produced");
const InboundDeliveryReceivedForInspection = owed("inbound-delivery-received-for-inspection", "trigger", "an event with no module yet", "an inbound delivery is received where a quality standard asks for incoming inspection");
const CalibrationDue = owed("calibration-due", "trigger", "a schedule with no module yet", "a calibration falls due");

// APQC PCF 8.0, element 10369, name: "Perform quality testing"
// APQC PCF 8.0, element 10369, definition: "Executing tests to evaluate the quality of the products manufactured. Calibrate the test equipment. Conduct the actual tests. Record the results and outcomes of the quality test conducted."
// Ours, printed from the slots below, name: "Run the assessment of the quality of what is bought and made"
// Ours, printed from the slots below, definition: "Run the assessment of the quality of what is bought and made, so that whether the quality of what is bought and made is good enough is known from evidence, and something is done about it. What is looked at is stated by the lot record and the shipment record. It is held against the quality standard record. The evidence is stated by the inspection record. What was found is stated by the inspection record. Who judges is stated by the inspection record. What is done about it is stated by the lot record and a corrective action request that activity 4.3.3.6 raises. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the quality standard, lot, production order, shipment, fixed asset and support case records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection and lot records. It raises a corrective action request. It computes nonconformance trend."
export const e4_3_3: Element = {
  id: "4.3.3", level: 3, parent: E4_3,
  pcf_id: 10369,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Lot, words: "the quality of what is bought and made" }, {
    of: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    found: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    by: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    next: proposed([{ record: Lot }, { request: CorrectiveActionRequest, raised_by: E4_3_3_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Inspection, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
    { record: NonconformanceTrend, type: "computed", place: "inside", by: NonconformanceTrendComputation },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: Lot, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: NoResultReportedFromEquipmentPastItsCalibrationDateControl, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LotProduced },
    { kind: "event", ref: InboundDeliveryReceivedForInspection },
    { kind: "schedule", ref: CalibrationDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to evaluate the quality of the products", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E4_3_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_1_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
