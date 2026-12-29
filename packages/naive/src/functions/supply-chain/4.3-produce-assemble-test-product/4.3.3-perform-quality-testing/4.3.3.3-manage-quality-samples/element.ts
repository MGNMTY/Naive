import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InventoryTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_3 } from "../../../handles.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";

// APQC PCF 8.0, element 20956, name: "Manage quality samples"
// APQC PCF 8.0, element 20956, definition: "Selecting a set of elements from a product lot to draw conclusions or make inferences about the quality of the product lot from which the sample is drawn. Sampling is frequently used because gathering data on every product produced by a company is often impossible, impractical, or too costly to collect."
// Ours, printed from the slots below, name: "Take and keep the inventory of sample stock to test each lot with"
// Ours, printed from the slots below, definition: "Take and keep the inventory of sample stock to test each lot with, so that there is enough sample stock to test each lot with when it is needed, and no money sits in what is not. What is held, and how much, is stated by the inspection record. Its place is stated by nothing, because no record says where a sample is kept. What comes in and goes out is stated by the inspection record. When more is ordered is stated by the quality standard record. What it is worth is stated by nothing, because no record puts a worth on units taken as samples. That the count is right is shown by the inspection record. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the quality standard and lot records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection record."
export const e4_3_3_3: Element = {
  id: "4.3.3.3", level: 4, parent: E4_3_3,
  pcf_id: 20956,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("take and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InventoryTemplate, { of: Inspection, words: "sample stock to test each lot with" }, {
    what: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    where: proposed({ none: "no record says where a sample is kept" }, TEMPLATE_DRAFT),
    moves: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    reorder: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    worth: proposed({ none: "no record puts a worth on units taken as samples" }, TEMPLATE_DRAFT),
    checked: proposed({ record: Inspection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Inspection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("a product lot to draw conclusions", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
