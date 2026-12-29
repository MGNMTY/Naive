import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_2_5 } from "../../../../handles.ts";
import { QualityStandard } from "../../../../../../records/types/quality-standard.record.ts";
import { ReturnAuthorisation } from "../../../../../../records/types/return-authorisation.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 12708, name: "Determine quality of controlled part"
// APQC PCF 8.0, element 12708, definition: "Implement a checks and balances system to verify that returned parts meet acceptable quality standards to determine appropriate disposition activity."
// Ours, printed from the slots below, name: "Make the assessment of each item that came back"
// Ours, printed from the slots below, definition: "Make the assessment of each item that came back, so that whether each item that came back is good enough is known from evidence, and something is done about it. What is looked at is stated by the shipment record and the return authorisation record. It is held against the quality standard record. The evidence is stated by the return authorisation record. What was found is stated by the shipment record. Who judges is stated by nothing, because no record says who judged an item that came back. What is done about it is stated by the shipment record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_5_1: Element = {
  id: "4.4.2.5.1", level: 5, parent: E4_4_2_5,
  pcf_id: 12708,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ReturnAuthorisation, words: "each item that came back" }, {
    of: proposed([{ record: Shipment }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    found: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record says who judged an item that came back" }, TEMPLATE_DRAFT),
    next: proposed({ record: Shipment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify that returned parts meet acceptable quality standards to determine appropriate disposition activity", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
