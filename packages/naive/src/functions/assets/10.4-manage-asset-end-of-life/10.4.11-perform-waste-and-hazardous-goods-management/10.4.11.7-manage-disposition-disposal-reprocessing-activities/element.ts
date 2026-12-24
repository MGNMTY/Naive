import { E10_4_11 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, DispositionRouteDecision, HazardousWasteAndTransportRulesControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { WasteManifest } from "../../../../../records/types/waste-manifest.record.ts";

// APQC PCF 8.0, element 12186, name: "Manage disposition, disposal, reprocessing activities"
// APQC PCF 8.0, element 12186, definition: "Performing disposition, disposal, and reprocessing activities."
// Ours, printed from the slots below, name: "Place each order for hazardous waste to be taken away and treated"
// Ours, printed from the slots below, definition: "Place each order for hazardous waste to be taken away and treated, so that what was ordered of hazardous waste to be taken away and treated arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the waste manifest record. What is ordered, and how much, is stated by the waste manifest record. What it costs is stated by the waste manifest record. Where and by when it arrives is stated by the waste manifest record. Its progress is stated by the waste manifest record. What happens when it is late, wrong or sent back is stated by the waste manifest record. It starts when the disposition route decision is taken or the hazardous substance record is written. It reads the disposition route, hazardous substance, supplier and fixed asset records. It is held to the hazardous waste and transport rules and decision rights records. The assets agent performs it. It writes the waste manifest record."
export const e10_4_11_7: Element = {
  id: "10.4.11.7", level: 4, parent: E10_4_11,
  pcf_id: 12186,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: WasteManifest, words: "hazardous waste to be taken away and treated" }, {
    parties: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    items: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    price: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    delivery: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    state: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    short: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WasteManifest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DispositionRouteDecision, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 },
    { ref: DecisionRights, source: E10_4_11 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
