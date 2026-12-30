import { E3_1_2, E3_1_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, OpportunityValue, OpportunityValueComputation } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketAnatomy } from "../../../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10117, name: "Determine target segments"
// APQC PCF 8.0, element 10117, definition: "Identifying the targeted segment of customers. Deduce those particular customer segments that are to be targeted from among the market segments."
// Ours, printed from the slots below, name: "Make the decision about which customer groups to target"
// Ours, printed from the slots below, definition: "Make the decision about which customer groups to target, so that the choice about which customer groups to target is made once, by the one who may make it, for reasons that can be read later. The question is stated by the segment record. What could be chosen is stated by the segment record. The options are judged by the market anatomy record and the market study record. What is known about each option is stated by opportunity value, which activity 3.1.2.1 computes and the market study record. Who may decide is stated by the decision rights record. What follows from it is stated by the marketing plan record and the campaign record. It starts when the opportunity value record is written. It reads the segment, market study, market anatomy and opportunity value records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the segment and ranking records."
export const e3_1_2_2: Element = {
  id: "3.1.2.2", level: 4, parent: E3_1_2,
  pcf_id: 10117,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Segment, words: "which customer groups to target" }, {
    question: proposed({ record: Segment }, TEMPLATE_DRAFT),
    options: proposed({ record: Segment }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: MarketAnatomy }, { record: MarketStudy }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: OpportunityValueComputation, from: E3_1_2_1 }, { record: MarketStudy }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: MarketingPlan }, { record: Campaign }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Segment, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: MarketAnatomy, place: "inside" },
    { record: OpportunityValue, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
