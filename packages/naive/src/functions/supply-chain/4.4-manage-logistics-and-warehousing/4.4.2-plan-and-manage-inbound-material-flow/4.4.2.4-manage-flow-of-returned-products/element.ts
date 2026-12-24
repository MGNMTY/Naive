import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_2 } from "../../../handles.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10352, name: "Manage flow of returned products"
// APQC PCF 8.0, element 10352, definition: "Tracking and taking care of the products that have been internally returned either because of their deficiency or in cases of incorrect delivery."
// Ours, printed from the slots below, name: "Run the process for getting goods back from a customer"
// Ours, printed from the slots below, definition: "Run the process for getting goods back from a customer, so that getting goods back from a customer comes out the same way each time, whoever does the work. What starts it is stated by the return authorisation record. What it takes in is stated by the return authorisation record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record and the support policy record. What comes out is stated by the shipment record. Whether it goes right is seen from the shipment record and the return authorisation record. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the return authorisation and shipment records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_4: Element = {
  id: "4.4.2.4", level: 4, parent: E4_4_2,
  pcf_id: 10352,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ReturnAuthorisation, words: "getting goods back from a customer" }, {
    start: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    uses: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ProcurementPlan }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed([{ record: Shipment }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ReturnAuthorisation, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
