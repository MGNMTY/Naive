import { E3_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketShare, MarketShareComputation, MarketingAndSalesAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10109, name: "Identify market segments"
// APQC PCF 8.0, element 10109, definition: "Identifying a section of the customer population to target for marketing products/services. Create segments within the customer population for targeted marketing campaigns, which increase the efficacy of marketing outlay. Determine the right customer segments, craft effective marketing messages, and efficiently communicate them. Determine the optimal pricing mix. Consider assistance from professional services for market segmentation studies, with coordination and oversight from the marketing/sales functions."
// Ours, printed from the slots below, name: "Draw up the classification of buyers"
// Ours, printed from the slots below, definition: "Draw up the classification of buyers, so that two people put the same buyers in the same group. The groups are stated by the segment record. Which group is part of which is stated by the segment record. What puts a thing in a group is stated by the segment record. Who relies on it is stated by the campaign record, the channel record and the price list record. It is changed only by the decision rights record. It starts when the market study record is written. It reads the stakeholder profile, market study, market analysis and sales order records. It is held to the publication policy and consent rule records. The marketing and sales agent performs it. It writes the segment record. It computes market share."
export const e3_1_1_2: Element = {
  id: "3.1.1.2", level: 4, parent: E3_1_1,
  pcf_id: 10109,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Segment, words: "buyers" }, {
    groups: proposed({ record: Segment }, TEMPLATE_DRAFT),
    order: proposed({ record: Segment }, TEMPLATE_DRAFT),
    test: proposed({ record: Segment }, TEMPLATE_DRAFT),
    used_by: proposed([{ record: Campaign }, { record: Channel }, { record: PriceList }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Segment, type: "stored", place: "inside" },
    { record: MarketShare, type: "computed", place: "inside", by: MarketShareComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to target for marketing products / services", DEFINITION_CUE, 0.92),
  arrows: derived(readersOfWhatItWrites),
};
