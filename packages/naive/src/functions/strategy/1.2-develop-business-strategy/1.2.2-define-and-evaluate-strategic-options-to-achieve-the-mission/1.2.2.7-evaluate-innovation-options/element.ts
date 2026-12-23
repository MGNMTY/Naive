import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_2 } from "../../../handles.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ResearchSynthesis } from "../../../../../records/types/research-synthesis.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { ValidationSolution } from "../../../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 21610, name: "Evaluate innovation options"
// APQC PCF 8.0, element 21610, definition: "Evaluating innovation options to advance technology, products/services, and/or operational performance."
// Ours, printed from the slots below, name: "Carry out the assessment of each new technology, product or way of working the business could try"
// Ours, printed from the slots below, definition: "Carry out the assessment of each new technology, product or way of working the business could try, so that whether each new technology, product or way of working the business could try is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the mission record. The evidence is stated by the research synthesis record, the validation solution record and the product record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, product, research synthesis and validation solution records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_7: Element = {
  id: "1.2.2.7", level: 4, parent: E1_2_2,
  pcf_id: 21610,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each new technology, product or way of working the business could try" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Mission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ResearchSynthesis }, { record: ValidationSolution }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: ResearchSynthesis, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
