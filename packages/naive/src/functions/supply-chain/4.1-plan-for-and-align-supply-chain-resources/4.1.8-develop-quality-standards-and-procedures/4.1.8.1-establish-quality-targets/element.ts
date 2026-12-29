import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { NonconformanceTrend, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_8 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10371, name: "Establish quality targets"
// APQC PCF 8.0, element 10371, definition: "Defining specific qualitative and quantitative target figures."
// Ours, printed from the slots below, name: "Set each goal for the quality of each product and key material"
// Ours, printed from the slots below, definition: "Set each goal for the quality of each product and key material, so that everyone working on the quality of each product and key material can tell what is meant to become true, and whether it has. What is true once it is met is stated by the quality standard record. The figure that shows it is stated by the quality standard record. The date it is meant for is stated by nothing, because a quality target holds from the day it is accepted, with no later date to reach it by. Who answers for it is stated by nothing, because no record names who answers for a quality target. The larger goal it serves is stated by the production strategy record and the obligation record. It is set, and changed, only by the decision rights record. It starts when a product is approved, a bill of materials is approved, a non-conformance trend crosses a line or quality support cases cross a line. It reads the product, bill of materials, support case, obligation and nonconformance trend records. It is held to the obligation record. The supply chain agent performs it. It writes the quality standard record."
export const e4_1_8_1: Element = {
  id: "4.1.8.1", level: 4, parent: E4_1_8,
  pcf_id: 10371,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Product, words: "the quality of each product and key material" }, {
    true_when: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    measure: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    due: proposed({ none: "a quality target holds from the day it is accepted, with no later date to reach it by" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for a quality target" }, TEMPLATE_DRAFT),
    serves: proposed([{ record: ProductionStrategy }, { record: Obligation }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: QualityStandard, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: NonconformanceTrend, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
