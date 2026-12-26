import { E10_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 19223, name: "Plan construction resources"
// APQC PCF 8.0, element 19223, definition: "Determining what resources will need to be acquired in order to carry out construction. Plan when, where, and how resources will be used. Determine the length of time resources will be utilized."
// Ours, printed from the slots below, name: "Plan the resources for a build, both its labour and its materials"
// Ours, printed from the slots below, definition: "Plan the resources for a build, both its labour and its materials, so that the work of a build, both its labour and its materials is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the construction plan record. What is there is stated by the inventory item record and the fixed asset record. When it is needed is stated by the construction plan record. Where it comes from is stated by the supplier record. What it costs is stated by the construction plan record. What happens when there is not enough is stated by nothing, because no record says what gives way when labour or materials run short. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the construction plan and supplier records. It is held to the building codes and the permits the authority sets and decision rights records. The assets agent performs it. It writes the construction plan record."
export const e10_2_2_5: Element = {
  id: "10.2.2.5", level: 4, parent: E10_2_2,
  pcf_id: 19223,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: ConstructionPlan, words: "a build, both its labour and its materials" }, {
    what: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    have: proposed([{ record: InventoryItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    when: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    from: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    cost: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when labour or materials run short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
