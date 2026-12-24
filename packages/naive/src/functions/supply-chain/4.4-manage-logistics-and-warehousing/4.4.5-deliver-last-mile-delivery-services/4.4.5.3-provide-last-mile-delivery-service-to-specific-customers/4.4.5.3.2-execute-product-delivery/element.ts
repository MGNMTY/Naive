import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_3 } from "../../../../handles.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 21627, name: "Execute product delivery"
// APQC PCF 8.0, element 21627, definition: "Dispatching and delivering the resources needed for the specific service requirements from the source/warehouse. Manage the dispatch, transportation, and delivery of the services."
// Ours, printed from the slots below, name: "Run the process for taking goods to the door and handing them over"
// Ours, printed from the slots below, definition: "Run the process for taking goods to the door and handing them over, so that taking goods to the door and handing them over comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the shipment record. Whether it goes right is seen from the shipment record. Who answers for it is stated by the shipment record. It starts when an outbound shipment needs last mile delivery. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_3_2: Element = {
  id: "4.4.5.3.2", level: 5, parent: E4_4_5_3,
  pcf_id: 21627,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "taking goods to the door and handing them over" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    owner: proposed({ record: Shipment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
