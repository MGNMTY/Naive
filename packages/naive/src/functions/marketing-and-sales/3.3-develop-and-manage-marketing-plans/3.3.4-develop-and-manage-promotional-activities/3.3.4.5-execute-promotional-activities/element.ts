import { E3_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PublishGateControl } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 10169, name: "Execute promotional activities"
// APQC PCF 8.0, element 10169, definition: "Executing promotional programs in the market for reaching out to the desired customer segments. Implement the promotional schemes and campaigns. Create collaterals for the dissemination of information about the product, product line, brand, or company to the target audiences in an effective manner. Leverage relationships with distributors, vendors, and retailers. Consider enlisting professional services such as design, PR, and advertising firms."
// Ours, printed from the slots below, name: "Run the project for a planned promotion"
// Ours, printed from the slots below, definition: "Run the project for a planned promotion, so that a planned promotion is finished once, on time, for what was agreed. What it makes is stated by the campaign record. What is in it and out of it is stated by the campaign record. When it starts and ends is stated by the campaign record. The money and hours it may use are stated by the campaign record. Who works on it is stated by nothing, because a campaign names its channels and not who works on it. What could stop it is stated by nothing, because no record says what could stop a promotion once it is running. The result is accepted only by the decision rights record. It starts when the marketing message record is written. It reads the campaign, channel and marketing message records. It is held to the publication policy, decision rights and publish gate records. The founder performs it. It writes the campaign record."
export const e3_3_4_5: Element = {
  id: "3.3.4.5", level: 4, parent: E3_3_4,
  pcf_id: 10169,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Campaign, words: "a planned promotion" }, {
    result: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    scope: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    dates: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    cost: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    people: proposed({ none: "a campaign names its channels and not who works on it" }, TEMPLATE_DRAFT),
    risks: proposed({ none: "no record says what could stop a promotion once it is running" }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Channel, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_3_4 },
    { ref: DecisionRights, source: E3_3_4 },
    { ref: PublishGateControl, source: E3_3_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
