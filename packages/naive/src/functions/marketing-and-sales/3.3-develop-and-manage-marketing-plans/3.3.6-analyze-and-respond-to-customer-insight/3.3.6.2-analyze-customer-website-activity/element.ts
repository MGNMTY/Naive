import { E3_3_6, E3_3_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CustomerExperience } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerInsight, CustomerInsightComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { CustomerJourney } from "../../../../../records/types/customer-journey.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MarketingSitemap } from "../../../../../records/types/marketing-sitemap.record.ts";
import { SitePresence } from "../../../../../records/types/site-presence.record.ts";

// APQC PCF 8.0, element 16614, name: "Analyze customer website activity"
// APQC PCF 8.0, element 16614, definition: "Examining user activity on company, vendor or reseller websites to improve traffic on and to the website, improve user experience on the website to simplify purchasing process and encourage repeat purchases, and to increase the site's visibility in search engine results. Various metrics can be used to measure user activity, such as number of users who are new, returning or unique, time spent on page, session duration, bounce rate, click through rate, conversion rate, and others."
// Ours, printed from the slots below, name: "Analyze the customer experience of visitors to the website"
// Ours, printed from the slots below, definition: "Analyze the customer experience of visitors to the website, so that visitors to the website find dealing with the business easy, and come back. The one it belongs to is stated by the customer journey record. What they go through is stated by the customer journey record. How it goes for them is seen from customer insight, which activity 3.3.6.2 computes. Where it fails them is stated by the customer journey record. What the business does behind each stage is stated by the marketing sitemap record and the site presence record. It starts when the interaction record is written. It reads the site presence, marketing sitemap, customer journey and interaction records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It computes customer insight."
export const e3_3_6_2: Element = {
  id: "3.3.6.2", level: 4, parent: E3_3_6,
  pcf_id: 16614,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.53), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CustomerExperience, { of: SitePresence, words: "visitors to the website" }, {
    who: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    stages: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    feels: proposed({ computed: CustomerInsightComputation, from: E3_3_6_2 }, TEMPLATE_DRAFT),
    breaks: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    behind: proposed([{ record: MarketingSitemap }, { record: SitePresence }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SitePresence, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: CustomerJourney, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve traffic on and to the website", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
