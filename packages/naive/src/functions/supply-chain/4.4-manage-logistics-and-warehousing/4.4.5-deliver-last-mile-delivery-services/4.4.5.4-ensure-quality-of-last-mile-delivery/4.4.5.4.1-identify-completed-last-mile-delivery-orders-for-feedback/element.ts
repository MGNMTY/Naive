import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { LastMileQuality, LastMileQualityComputation, SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_4, E4_4_5_4_1 } from "../../../../handles.ts";
import { Permission } from "../../../../../../records/types/permission.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";
import { Survey } from "../../../../../../records/types/survey.record.ts";

// APQC PCF 8.0, element 21630, name: "Identify completed last mile delivery orders for feedback"
// APQC PCF 8.0, element 21630, definition: "Determining the service orders that have been successfully delivered. Identify the service orders completed and delivered to the customer. Leverage communication systems to ensure coordination with the customers in order to avoid mishaps."
// Ours, printed from the slots below, name: "List the information about the door deliveries that are done and can be asked about"
// Ours, printed from the slots below, definition: "List the information about the door deliveries that are done and can be asked about, so that anyone who may see it can rely on what is on record about the door deliveries that are done and can be asked about. What it says is stated by last mile quality, which task 4.4.5.4.1 computes. Where it comes from is stated by the shipment record. What it is used for is stated by the survey record. That it is right is shown by the shipment record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because it is worked out each time it is read and never kept. It starts when the shipment record is written. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It computes last mile quality."
export const e4_4_5_4_1: Element = {
  id: "4.4.5.4.1", level: 5, parent: E4_4_5_4,
  pcf_id: 21630,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("list", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Shipment, words: "the door deliveries that are done and can be asked about" }, {
    holds: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4_1 }, TEMPLATE_DRAFT),
    source: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Survey }, TEMPLATE_DRAFT),
    correct: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "it is worked out each time it is read and never kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
