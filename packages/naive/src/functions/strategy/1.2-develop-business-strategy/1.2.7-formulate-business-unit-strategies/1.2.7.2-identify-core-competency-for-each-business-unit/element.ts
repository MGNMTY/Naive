import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompetenceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BusinessUnitStrategyViewDocument, StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_7 } from "../../../handles.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationTeam } from "../../../../../records/types/validation-team.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 19957, name: "Identify core competency for each business unit"
// APQC PCF 8.0, element 19957, definition: "Determining the resources and skills of each business unit based on knowledge and technical capacity. Enable business units to meet customer needs and grow in a competitive marketplace."
// Ours, printed from the slots below, name: "Identify each competence of each product line"
// Ours, printed from the slots below, definition: "Identify each competence of each product line, so that the business knows what each product line can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the product capability record. The result it reaches is stated by the product capability record and the stakeholder profile record. It has been shown by the value proposition record. What keeps others from copying it is stated by the value proposition record. It rests on the product record and the validation team record. It is kept up by nothing, because no record says how what a product line does best is kept up. It starts when a goal changes or a product line is added. It reads the product, product capability and stakeholder profile records. The strategy agent performs it. It compiles business-unit strategy view."
export const e1_2_7_2: Element = {
  id: "1.2.7.2", level: 4, parent: E1_2_7,
  pcf_id: 19957,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetenceTemplate, { of: Product, words: "each product line" }, {
    holder: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    result: proposed([{ record: ProductCapability }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    proof: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    hard_to_copy: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Product }, { record: ValidationTeam }], TEMPLATE_DRAFT),
    upkeep: proposed({ none: "no record says how what a product line does best is kept up" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessUnitStrategyViewDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet customer needs", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
