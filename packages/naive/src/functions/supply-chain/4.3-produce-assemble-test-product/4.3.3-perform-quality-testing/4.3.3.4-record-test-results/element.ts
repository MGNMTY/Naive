import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { NoResultReportedFromEquipmentPastItsCalibrationDateControl, NonconformanceTrendComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_3, E4_3_3_5 } from "../../../handles.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";

// APQC PCF 8.0, element 10375, name: "Record test results"
// APQC PCF 8.0, element 10375, definition: "Documenting the results and outcomes of the quality tests. Track the performance of the production process. Record/Document it to evaluate the qualitative efficiency of the production process. Use electronic devices and software in order to ensure effectiveness in recording the results and outcomes of the test."
// Ours, printed from the slots below, name: "Record the information about how each lot did in its tests"
// Ours, printed from the slots below, definition: "Record the information about how each lot did in its tests, so that anyone who may see it can rely on what is on record about how each lot did in its tests. What it says is stated by the inspection record and the lot record. Where it comes from is stated by the inspection record. What it is used for is stated by the lot record and nonconformance trend, which activity 4.3.3.5 computes. That it is right is shown by the inspection record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the inspection, lot and quality standard records. It is held to the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection and lot records."
export const e4_3_3_4: Element = {
  id: "4.3.3.4", level: 4, parent: E4_3_3,
  pcf_id: 10375,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Inspection, words: "how each lot did in its tests" }, {
    holds: proposed([{ record: Inspection }, { record: Lot }], TEMPLATE_DRAFT),
    source: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: Lot }, { computed: NonconformanceTrendComputation, from: E4_3_3_5 }], TEMPLATE_DRAFT),
    correct: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Inspection, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Inspection, place: "inside" },
    { record: Lot, place: "inside" },
    { record: QualityStandard, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoResultReportedFromEquipmentPastItsCalibrationDateControl, source: E4_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
