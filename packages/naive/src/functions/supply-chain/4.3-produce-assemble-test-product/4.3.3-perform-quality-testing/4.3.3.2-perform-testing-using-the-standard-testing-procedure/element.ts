import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { NoResultReportedFromEquipmentPastItsCalibrationDateControl, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_3 } from "../../../handles.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10374, name: "Perform testing using the standard testing procedure"
// APQC PCF 8.0, element 10374, definition: "Performing testing using calibrated equipment and in consent with the standard testing procedure, including testing time."
// Ours, printed from the slots below, name: "Make the assessment of each lot or delivery put to the standard test"
// Ours, printed from the slots below, definition: "Make the assessment of each lot or delivery put to the standard test, so that whether each lot or delivery put to the standard test is good enough is known from evidence, and something is done about it. What is looked at is stated by the lot record and the shipment record. It is held against the quality standard record. The evidence is stated by the inspection record. What was found is stated by the inspection record. Who judges is stated by the inspection record. What is done about it is stated by the lot record. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the quality standard, lot, production order, shipment and inspection records. It is held to the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection record."
export const e4_3_3_2: Element = {
  id: "4.3.3.2", level: 4, parent: E4_3_3,
  pcf_id: 10374,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Lot, words: "each lot or delivery put to the standard test" }, {
    of: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    found: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    by: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    next: proposed({ record: Lot }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Inspection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: Lot, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Inspection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoResultReportedFromEquipmentPastItsCalibrationDateControl, source: E4_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
