import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FleetRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_4, E4_4_4_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10362, name: "Manage transportation fleet"
// APQC PCF 8.0, element 10362, definition: "Taking care of a range of functions related to the means of transport used for delivering the end products. Manage vehicle financing, vehicle maintenance, vehicle telematics (tracking and diagnostics), driver management, speed management, fuel management, and health and safety management."
// Ours, printed from the slots below, name: "Raise each request for a delivery vehicle or work on one"
// Ours, printed from the slots below, definition: "Raise each request for a delivery vehicle or work on one, so that whoever asks for a delivery vehicle or work on one gets a fair answer in time. Who asks is stated by a fleet request that activity 4.4.4.3 raises. What is asked is stated by a fleet request that activity 4.4.4.3 raises. What entitles them to it is stated by the shipment record and the fixed asset record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the shipment record. The answer, and why, is stated by the fixed asset record and the work order record. It starts when the shipment record is written. It reads the fixed asset and shipment records. It is held to the function switch record. The supply chain agent performs it. It raises a fleet request."
export const e4_4_4_3: Element = {
  id: "4.4.4.3", level: 4, parent: E4_4_4,
  pcf_id: 10362,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "a delivery vehicle or work on one" }, {
    asker: proposed({ request: FleetRequest, raised_by: E4_4_4_3 }, TEMPLATE_DRAFT),
    asked: proposed({ request: FleetRequest, raised_by: E4_4_4_3 }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Shipment }, { record: FixedAsset }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    answer: proposed([{ record: FixedAsset }, { record: WorkOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FleetRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
