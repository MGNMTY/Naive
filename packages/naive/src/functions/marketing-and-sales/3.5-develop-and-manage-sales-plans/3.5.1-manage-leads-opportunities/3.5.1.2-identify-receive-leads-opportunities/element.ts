import { E3_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SalesOpportunity } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, NoContactDetailsInAnyRecordControl } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10189, name: "Identify/receive leads/opportunities"
// APQC PCF 8.0, element 10189, definition: "Qualifying the prospective customers into credible leads by gauging their behavior against the organization's offering. Triangulate leads to increase the efficiency of sales and marketing efforts. Build a detailed profile of the prospects. Determine what products/services they already use, if they have decision- making authority, their views on the products/services they already use, how prone they are to switch, if the organization's solution better in some attributes than those prospects currently use, etc."
// Ours, printed from the slots below, name: "Receive each sales opportunity with a buyer who has just shown interest"
// Ours, printed from the slots below, definition: "Receive each sales opportunity with a buyer who has just shown interest, so that the business spends its selling time on the sales to a buyer who has just shown interest it can win and wants to win. Who may buy is stated by the opportunity record and the relationship record. What they want to solve is stated by nothing, because no record says what they want to solve until the lead is checked. What is offered, and at what price, is stated by nothing, because nothing is offered to a new lead yet. Who decides on their side, and by when, is stated by nothing, because no record says who decides on their side until the lead is checked. Its likelihood is stated by nothing, because no record says how likely a new lead is before it is checked. What it is worth to the business is stated by the opportunity record. What happens next is stated by the opportunity record. It starts when the relationship record is written. It reads the campaign, channel, interaction and relationship records. It is held to the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_1_2: Element = {
  id: "3.5.1.2", level: 4, parent: E3_5_1,
  pcf_id: 10189,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SalesOpportunity, { of: Opportunity, words: "a buyer who has just shown interest" }, {
    customer: proposed([{ record: Opportunity }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ none: "no record says what they want to solve until the lead is checked" }, TEMPLATE_DRAFT),
    offer: proposed({ none: "nothing is offered to a new lead yet" }, TEMPLATE_DRAFT),
    buyer: proposed({ none: "no record says who decides on their side until the lead is checked" }, TEMPLATE_DRAFT),
    chance: proposed({ none: "no record says how likely a new lead is before it is checked" }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoContactDetailsInAnyRecordControl, source: E3_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
