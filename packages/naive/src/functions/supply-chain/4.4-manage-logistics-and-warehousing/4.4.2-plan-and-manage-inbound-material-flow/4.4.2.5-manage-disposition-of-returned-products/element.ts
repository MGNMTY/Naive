import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CloseReturnRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_2, E4_4_2_5_4 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 20109, name: "Manage disposition of returned products"
// APQC PCF 8.0, element 20109, definition: "Determining if a returned product can be salvaged or repaired. Salvage or repair is dependent upon the product, the condition of the product, or the availability of a like item."
// Ours, printed from the slots below, name: "Make and carry out the decision about what becomes of goods that came back"
// Ours, printed from the slots below, definition: "Make and carry out the decision about what becomes of goods that came back, so that the choice about what becomes of goods that came back is made once, by the one who may make it, for reasons that can be read later. The question is stated by the shipment record. What could be chosen is stated by the procurement plan record. The options are judged by the procurement plan record and the quality standard record. What is known about each option is stated by the return authorisation record and the shipment record. Who may decide is stated by the decision rights record. What follows from it is stated by the shipment record and a request to close return that task 4.4.2.5.4 raises. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a request to close return."
export const e4_4_2_5: Element = {
  id: "4.4.2.5", level: 4, parent: E4_4_2,
  pcf_id: 20109,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make and carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ReturnAuthorisation, words: "what becomes of goods that came back" }, {
    question: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    options: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: ProcurementPlan }, { record: QualityStandard }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ReturnAuthorisation }, { record: Shipment }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Shipment }, { request: CloseReturnRequest, raised_by: E4_4_2_5_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CloseReturnRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
