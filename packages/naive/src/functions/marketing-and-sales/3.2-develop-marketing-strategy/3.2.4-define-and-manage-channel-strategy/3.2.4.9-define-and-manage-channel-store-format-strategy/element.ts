import { E3_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { CustomerJourney } from "../../../../../records/types/customer-journey.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingMatrix } from "../../../../../records/types/marketing-matrix.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../../../records/types/marketing-sitemap.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { SitePresence } from "../../../../../records/types/site-presence.record.ts";

// APQC PCF 8.0, element 11458, name: "Define and manage channel/store format strategy"
// APQC PCF 8.0, element 11458, definition: "Establishing and overseeing the strategic role, structure, and positioning of marketing channels and customer engagement formats, including how they are used to reach target audiences, deliver brand experiences, and support overall marketing objectives."
// Ours, printed from the slots below, name: "Define and manage the design of the business's own website and shops"
// Ours, printed from the slots below, definition: "Define and manage the design of the business's own website and shops, so that whoever makes the business's own website and shops knows what to make, and it does what it is for once made. What it must do is stated by the customer journey record. Its parts, and how they fit, are stated by the marketing sitemap record. How it behaves in use is stated by the customer journey record. What it must stay within is stated by the publication policy record. Why this was chosen is stated by the marketing sitemap record and the stakeholder profile record. That it works is shown by the site presence record. It is approved only by the decision rights record. It starts when the customer journey record is written. It reads the customer journey, segment, stakeholder profile and marketing message records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the marketing sitemap record."
export const e3_2_4_9: Element = {
  id: "3.2.4.9", level: 4, parent: E3_2_4,
  pcf_id: 11458,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("define and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: MarketingSitemap, words: "the business's own website and shops" }, {
    does: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    made_of: proposed({ record: MarketingSitemap }, TEMPLATE_DRAFT),
    behaves: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    limits: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    why: proposed([{ record: MarketingSitemap }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    shown_by: proposed({ record: SitePresence }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingSitemap, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_4 },
    { ref: MarketingMatrix, source: E3_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reach target audiences", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
