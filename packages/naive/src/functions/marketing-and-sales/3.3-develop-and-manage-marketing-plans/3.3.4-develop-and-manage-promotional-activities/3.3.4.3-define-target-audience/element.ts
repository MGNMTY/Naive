import { E3_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10160, name: "Define target audience"
// APQC PCF 8.0, element 10160, definition: "Determining the appropriate audience to direct marketing efforts at. Identify the particular group of customers to target. Discover the appropriate customer groups at a micro-level. Use techniques such as segmentation analysis, whereby the entire population is sliced according to certain demographic or behavioral attributes."
// Ours, printed from the slots below, name: "Make the decision about whom a promotion is for"
// Ours, printed from the slots below, definition: "Make the decision about whom a promotion is for, so that the choice about whom a promotion is for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the campaign record. What could be chosen is stated by the segment record. The options are judged by the campaign record and the goal record. What is known about each option is stated by the segment record and the market study record. Who may decide is stated by the decision rights record. What follows from it is stated by the campaign record. It starts when the marketing plan names a campaign, Strategy asks to communicate the mission, Strategy asks to communicate the strategy brief or the daily review falls due while a campaign is open. It reads the campaign and segment records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It writes the campaign record."
export const e3_3_4_3: Element = {
  id: "3.3.4.3", level: 4, parent: E3_3_4,
  pcf_id: 10160,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.67), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Campaign, words: "whom a promotion is for" }, {
    question: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    options: proposed({ record: Segment }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Campaign }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Segment }, { record: MarketStudy }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Campaign }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to target", DEFINITION_CUE, 0.82, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
