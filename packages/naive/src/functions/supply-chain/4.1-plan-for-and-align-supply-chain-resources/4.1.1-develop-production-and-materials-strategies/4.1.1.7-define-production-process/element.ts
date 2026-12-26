import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ProductionPerformanceComputation, SupplyChainAgent, SupplyChainsOwnApprovedPoliciesControl } from "../../../../shared/owed.ts";
import { E4_1_1, E4_3_2_6 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";

// APQC PCF 8.0, element 14193, name: "Define production process"
// APQC PCF 8.0, element 14193, definition: "Outlining the scheme of processing inventory into finished products/services. This includes the use of raw materials, machinery, skill sets, and knowledge to create new offerings."
// Ours, printed from the slots below, name: "Define the process for turning materials into finished products"
// Ours, printed from the slots below, definition: "Define the process for turning materials into finished products, so that turning materials into finished products comes out the same way each time, whoever does the work. What starts it is stated by the production order record. What it takes in is stated by the bill of materials record and the fixed asset record. The steps are stated by the production strategy record. The rules it is held to are stated by the quality standard record and the policy record. What comes out is stated by the lot record. Whether it goes right is seen from production performance, which activity 4.3.2.6 computes. Who answers for it is stated by nothing, because no record names one person who answers for how products are made. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the production strategy, product and fixed asset records. It is held to the Supply chain's own approved policies record. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_1_7: Element = {
  id: "4.1.1.7", level: 4, parent: E4_1_1,
  pcf_id: 14193,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "turning materials into finished products" }, {
    start: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    rules: proposed([{ record: QualityStandard }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed({ record: Lot }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names one person who answers for how products are made" }, TEMPLATE_DRAFT),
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
