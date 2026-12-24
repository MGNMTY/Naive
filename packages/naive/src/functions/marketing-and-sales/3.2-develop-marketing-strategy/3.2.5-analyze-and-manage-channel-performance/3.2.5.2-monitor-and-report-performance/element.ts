import { E3_2_5, E3_2_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelPerformance, ChannelPerformanceComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MarketingSitemap } from "../../../../../records/types/marketing-sitemap.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SitePresence } from "../../../../../records/types/site-presence.record.ts";

// APQC PCF 8.0, element 16574, name: "Monitor and report performance"
// APQC PCF 8.0, element 16574, definition: "Tracking trends and changes in performance inside individual marketing channels and in channels collectively. Summarize and document results. Alert relevant parties about significant or unexpected deviations from expected behaviors."
// Ours, printed from the slots below, name: "Draw up the report on channel performance"
// Ours, printed from the slots below, definition: "Draw up the report on channel performance, so that its readers know how channel performance stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record says who reads the channel figures. What they decide with it is stated by the channel record. The period it covers is stated by nothing, because no record says which period the channel figures cover. What it says is stated by channel performance, which activity 3.2.5.2 computes and the site presence record. Its figures come from the interaction record, the opportunity record and the money summary record. When it is due is stated by nothing, because no record says how often the channel figures are due. Who stands behind it is stated by the channel record. It starts when the channel record is written. It reads the channel, interaction, opportunity, marketing sitemap and money summary records. The marketing and sales agent performs it. It writes the site presence record. It computes channel performance."
export const e3_2_5_2: Element = {
  id: "3.2.5.2", level: 4, parent: E3_2_5,
  pcf_id: 16574,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ChannelPerformance, words: "channel performance" }, {
    readers: proposed({ none: "no record says who reads the channel figures" }, TEMPLATE_DRAFT),
    decides: proposed({ record: Channel }, TEMPLATE_DRAFT),
    period: proposed({ none: "no record says which period the channel figures cover" }, TEMPLATE_DRAFT),
    content: proposed([{ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, { record: SitePresence }], TEMPLATE_DRAFT),
    source: proposed([{ record: Interaction }, { record: Opportunity }, { record: MoneySummary }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how often the channel figures are due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChannelPerformance, type: "computed", place: "inside", by: ChannelPerformanceComputation },
    { record: SitePresence, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
