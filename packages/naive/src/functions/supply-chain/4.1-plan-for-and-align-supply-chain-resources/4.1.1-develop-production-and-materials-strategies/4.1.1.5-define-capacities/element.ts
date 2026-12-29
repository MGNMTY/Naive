import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent, SupplyChainsOwnApprovedPoliciesControl } from "../../../../shared/owed.ts";
import { E4_1_1 } from "../../../handles.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10233, name: "Define capacities"
// APQC PCF 8.0, element 10233, definition: "Outlining the manufacturing and processing capacities of the organization. Delineate the capabilities required for optimizing output with available resources. Analyze capabilities possessed by the organization concerning the raw materials required and the process necessitated for producing finished products."
// Ours, printed from the slots below, name: "Define the capability for making enough products to meet demand"
// Ours, printed from the slots below, definition: "Define the capability for making enough products to meet demand, so that the business can do what making enough products to meet demand asks of it when it is needed. What it lets the business do is stated by the production strategy record. How well it can do it today is stated by the production strategy record. How well it needs to is stated by the forecast record. It rests on the fixed asset record and the supplier record. What the shortfall costs is stated by nothing, because no record says what it costs when too little can be made. Who answers for it is stated by nothing, because no record names who answers for how much can be made. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the production strategy, product and fixed asset records. It is held to the Supply chain's own approved policies record. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_1_5: Element = {
  id: "4.1.1.5", level: 4, parent: E4_1_1,
  pcf_id: 10233,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: ProductionStrategy, words: "making enough products to meet demand" }, {
    does: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    level: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    needed: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: FixedAsset }, { record: Supplier }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what it costs when too little can be made" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for how much can be made" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: ProductionStrategy, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: Product, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupplyChainsOwnApprovedPoliciesControl, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
