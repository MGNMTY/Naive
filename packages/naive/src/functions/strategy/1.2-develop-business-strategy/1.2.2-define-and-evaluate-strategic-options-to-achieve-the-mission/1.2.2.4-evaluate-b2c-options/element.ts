import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_2 } from "../../../handles.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 21607, name: "Evaluate B2C options"
// APQC PCF 8.0, element 21607, definition: "Evaluating future business to customer opportunities against past and current approaches and performance. Gather insights into what competitors and other similar organizations are doing and the needs, goals, and expectations of customers and partners to understand potential future impact."
// Ours, printed from the slots below, name: "Carry out the assessment of each way to sell to people who buy for themselves"
// Ours, printed from the slots below, definition: "Carry out the assessment of each way to sell to people who buy for themselves, so that whether each way to sell to people who buy for themselves is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the mission record. The evidence is stated by the competitor record, the market analysis record, the validation problem record and the stakeholder profile record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the business model record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, stakeholder profile, validation problem, competitor and market analysis records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_4: Element = {
  id: "1.2.2.4", level: 4, parent: E1_2_2,
  pcf_id: 21607,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each way to sell to people who buy for themselves" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Mission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Competitor }, { record: MarketAnalysis }, { record: ValidationProblem }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
