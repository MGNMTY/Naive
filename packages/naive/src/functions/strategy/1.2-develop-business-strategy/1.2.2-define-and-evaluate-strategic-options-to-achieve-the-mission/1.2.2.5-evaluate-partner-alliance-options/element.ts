import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_2 } from "../../../handles.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 21608, name: "Evaluate partner/alliance options"
// APQC PCF 8.0, element 21608, definition: "Evaluating partnership and alliance opportunities to deliver products/services. Understand existing product and market models in use across the markets you serve, evolving trends, and the cost/benefit of potential new/updated partnership/alliance options."
// Ours, printed from the slots below, name: "Carry out the assessment of each partnership or alliance the business could join"
// Ours, printed from the slots below, definition: "Carry out the assessment of each partnership or alliance the business could join, so that whether each partnership or alliance the business could join is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the mission record. The evidence is stated by the market analysis record, the industry anatomy record, the product record and the money summary record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, product, market analysis, industry anatomy and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_5: Element = {
  id: "1.2.2.5", level: 4, parent: E1_2_2,
  pcf_id: 21608,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Partner, words: "each partnership or alliance the business could join" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Mission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MarketAnalysis }, { record: IndustryAnatomy }, { record: Product }, { record: MoneySummary }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver products / services", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
