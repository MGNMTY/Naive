import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_3 } from "../../../handles.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";

// APQC PCF 8.0, element 10318, name: "Calibrate test equipment"
// APQC PCF 8.0, element 10318, definition: "Regulating the equipment used for performing quality tests. Assess correspondence between the quality testing equipment and the desired quality standards. Ensure the calibration standard is more accurate than the instrument being tested."
// Ours, printed from the slots below, name: "Make the assessment of the accuracy of each testing instrument"
// Ours, printed from the slots below, definition: "Make the assessment of the accuracy of each testing instrument, so that whether the accuracy of each testing instrument is good enough is known from evidence, and something is done about it. What is looked at is stated by the fixed asset record. It is held against the quality standard record and the inspection record. The evidence is stated by the inspection record. What was found is stated by the inspection record. Who judges is stated by the inspection record. What is done about it is stated by the inspection record. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the fixed asset, quality standard and inspection records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection record."
export const e4_3_3_1: Element = {
  id: "4.3.3.1", level: 4, parent: E4_3_3,
  pcf_id: 10318,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: FixedAsset, words: "the accuracy of each testing instrument" }, {
    of: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    against: proposed([{ record: QualityStandard }, { record: Inspection }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    found: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    by: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    next: proposed({ record: Inspection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Inspection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: Inspection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
