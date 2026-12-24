import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_2 } from "../../../handles.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { IpAsset } from "../../../../../records/types/ip-asset.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 21609, name: "Evaluate IP acquisition options"
// APQC PCF 8.0, element 21609, definition: "Evaluating intellectual property acquisition options available to scale, modernize, and/or extend product/service reach. Understand the cost, risk, timing and lifecycle value of candidate acquisitions."
// Ours, printed from the slots below, name: "Carry out the assessment of each patent, brand or other right the business could buy"
// Ours, printed from the slots below, definition: "Carry out the assessment of each patent, brand or other right the business could buy, so that whether each patent, brand or other right the business could buy is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the constraints record. The evidence is stated by the product record and the money summary record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, product, constraints and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_6: Element = {
  id: "1.2.2.6", level: 4, parent: E1_2_2,
  pcf_id: 21609,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: IpAsset, words: "each patent, brand or other right the business could buy" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: MoneySummary }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to scale , modernize , and/or extend product / service reach", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
