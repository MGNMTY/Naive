import { E10_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 19243, name: "Conduct resource planning"
// APQC PCF 8.0, element 19243, definition: "Analyzing workload needs in relation to asset maintenance and plan resources around those needs."
// Ours, printed from the slots below, name: "Plan the resources for the maintenance tasks ahead"
// Ours, printed from the slots below, definition: "Plan the resources for the maintenance tasks ahead, so that the work of the maintenance tasks ahead is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the maintenance plan record. What is there is stated by the fixed asset record and the inventory item record. When it is needed is stated by the maintenance plan record. Where it comes from is stated by the supplier record. What it costs is stated by the budget record. What happens when there is not enough is stated by nothing, because no record says what gives way when a spare part or a repairer is missing. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the maintenance plan, fixed asset and supplier records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record."
export const e10_3_1_6: Element = {
  id: "10.3.1.6", level: 4, parent: E10_3_1,
  pcf_id: 19243,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: MaintenancePlan, words: "the maintenance tasks ahead" }, {
    what: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    have: proposed([{ record: FixedAsset }, { record: InventoryItem }], TEMPLATE_DRAFT),
    when: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    from: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when a spare part or a repairer is missing" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
