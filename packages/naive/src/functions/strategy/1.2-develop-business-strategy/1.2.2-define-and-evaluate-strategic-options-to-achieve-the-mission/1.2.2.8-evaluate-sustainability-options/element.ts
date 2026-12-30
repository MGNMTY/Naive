import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_2 } from "../../../handles.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { MaterialTopic } from "../../../../../records/types/material-topic.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 21611, name: "Evaluate sustainability options"
// APQC PCF 8.0, element 21611, definition: "Evaluating sustainability requirements, stakeholder expectations, and value proposition for options. Understand the potential activities and changes across environmental, social, and governance, the effort required, cost to implement, and benefits gained. The analysis should consider sustainable product/service lifecycles, operations, infrastructure, performance, and workforce."
// Ours, printed from the slots below, name: "Carry out the assessment of each way to do less harm to people and the environment"
// Ours, printed from the slots below, definition: "Carry out the assessment of each way to do less harm to people and the environment, so that whether each way to do less harm to people and the environment is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the constraints record and the stakeholder profile record. The evidence is stated by the product record and the money summary record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, stakeholder profile, product, constraints and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition and material topic records."
export const e1_2_2_8: Element = {
  id: "1.2.2.8", level: 4, parent: E1_2_2,
  pcf_id: 21611,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each way to do less harm to people and the environment" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed([{ record: Constraints }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: MoneySummary }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  // Declared, not proposed: that this activity writes material-topic was agreed on 2026-12-26 (docs/master/builds/strategy-record-types.json).
  outputs: [
    { record: ValueProposition, type: "stored", place: "inside" },
    { record: MaterialTopic, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
