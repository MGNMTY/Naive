import { E3_3_4, E3_3_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PromotionPerformanceComputation } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../../../records/types/publish-terms.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10159, name: "Develop marketing messages"
// APQC PCF 8.0, element 10159, definition: "Developing the central messages for a segment of its customers. Craft concise statements that position the value proposition of individual products/services around the pressing concerns in the market, thereby showing how the organization's offerings are the right fit for the customers."
// Ours, printed from the slots below, name: "Write the communication about a promoted product"
// Ours, printed from the slots below, definition: "Write the communication about a promoted product, so that the people a promoted product matters to know what they need to know, in time to use it. Whom it is for is stated by the marketing message record and the segment record. What it says is stated by the marketing message record. In whose name it is sent is stated by the marketing brand record. Where and when it reaches them is stated by the campaign record and the channel record. What it changed is seen from promotion performance, which activity 3.3.4.6 computes. It goes out only once approved by the publication policy record. It starts when the campaign record is written. It reads the campaign, segment, marketing brand and publish terms records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the marketing message record."
export const e3_3_4_2: Element = {
  id: "3.3.4.2", level: 4, parent: E3_3_4,
  pcf_id: 10159,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: MarketingMessage, words: "a promoted product" }, {
    audience: proposed([{ record: MarketingMessage }, { record: Segment }], TEMPLATE_DRAFT),
    message: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    sender: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
    channel: proposed([{ record: Campaign }, { record: Channel }], TEMPLATE_DRAFT),
    effect: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingMessage, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Segment, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: PublishTerms, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
