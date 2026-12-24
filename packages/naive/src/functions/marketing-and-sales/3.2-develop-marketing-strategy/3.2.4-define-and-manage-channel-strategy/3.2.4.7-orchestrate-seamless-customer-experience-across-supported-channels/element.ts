import { E3_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CustomerExperience } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, MarketingAndSalesAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { CustomerJourney } from "../../../../../records/types/customer-journey.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 20004, name: "Orchestrate seamless customer experience across supported channels"
// APQC PCF 8.0, element 20004, definition: "Coordinating marketing and distribution efforts across different channels that integrate well with each other, are in conformance with company values, visual identity and branding, and offer uniform customer service experience that drives customer loyalty and repeat business."
// Ours, printed from the slots below, name: "Shape the customer experience of customers who move between channels"
// Ours, printed from the slots below, definition: "Shape the customer experience of customers who move between channels, so that customers who move between channels find dealing with the business easy, and come back. The one it belongs to is stated by the customer journey record. What they go through is stated by the customer journey record. How it goes for them is seen from the customer journey record. Where it fails them is stated by the customer journey record. What the business does behind each stage is stated by the customer journey record and the channel record. It starts when the channel record is written. It reads the channel, segment, stakeholder profile and customer experience strategy records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the customer journey record."
export const e3_2_4_7: Element = {
  id: "3.2.4.7", level: 4, parent: E3_2_4,
  pcf_id: 20004,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("shape", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CustomerExperience, { of: CustomerJourney, words: "customers who move between channels" }, {
    who: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    stages: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    feels: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    breaks: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    behind: proposed([{ record: CustomerJourney }, { record: Channel }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
