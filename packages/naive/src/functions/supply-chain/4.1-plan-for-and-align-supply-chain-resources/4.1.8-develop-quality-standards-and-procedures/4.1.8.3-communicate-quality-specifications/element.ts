import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeliveredQualityComputation, QualitySpecificationDocument, SendSpecificationRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_8, E4_1_8_3, E4_2_5_4 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { Venture } from "../../../../../records/types/venture.record.ts";

// APQC PCF 8.0, element 10373, name: "Communicate quality specifications"
// APQC PCF 8.0, element 10373, definition: "Communicating the desired quality specifications to the manufacturing units, as well as the distribution centers, to avoid any misunderstanding or misinterpretation."
// Ours, printed from the slots below, name: "Send the communication about the quality each supplier must meet"
// Ours, printed from the slots below, definition: "Send the communication about the quality each supplier must meet, so that the people the quality each supplier must meet matters to know what they need to know, in time to use it. Whom it is for is stated by the supplier record. What it says is stated by the quality specification record. In whose name it is sent is stated by the venture record. Where and when it reaches them is stated by a request to send specification that activity 4.1.8.3 raises. What it changed is seen from delivered quality, which activity 4.2.5.4 computes. It goes out only once approved by the decision rights record. It starts when the quality standard record is written. It reads the quality standard and inventory item records. It is held to the function switch and obligation records. The supply chain agent performs it. It raises a request to send specification. It compiles quality specification."
export const e4_1_8_3: Element = {
  id: "4.1.8.3", level: 4, parent: E4_1_8,
  pcf_id: 10373,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Supplier, words: "the quality each supplier must meet" }, {
    audience: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    message: proposed({ record: QualitySpecificationDocument }, TEMPLATE_DRAFT),
    sender: proposed({ record: Venture }, TEMPLATE_DRAFT),
    channel: proposed({ request: SendSpecificationRequest, raised_by: E4_1_8_3 }, TEMPLATE_DRAFT),
    effect: proposed({ computed: DeliveredQualityComputation, from: E4_2_5_4 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualitySpecificationDocument, type: "compiled", place: "inside" },
    { record: SendSpecificationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
