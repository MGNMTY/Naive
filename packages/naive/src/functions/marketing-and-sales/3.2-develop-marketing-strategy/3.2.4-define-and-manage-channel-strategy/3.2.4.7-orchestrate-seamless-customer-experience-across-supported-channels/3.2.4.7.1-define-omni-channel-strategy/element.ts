import { E3_2_4_7 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, MarketingAndSalesAgent, StakeholderProfile } from "../../../../../shared/owed.ts";
import { Channel } from "../../../../../../records/types/channel.record.ts";
import { CustomerJourney } from "../../../../../../records/types/customer-journey.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Segment } from "../../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 16590, name: "Define omni-channel strategy"
// APQC PCF 8.0, element 16590, definition: "Devising a strategy to market company's products or services seamlessly through all or most channels that are in widespread use among the target market. This may mean cross-channel access to customer preferences and purchasing history to accept returned merchandise, provide refunds, resolve payment issues or to provide technical support."
// Ours, printed from the slots below, name: "Define the strategy for selling through all channels as one"
// Ours, printed from the slots below, definition: "Define the strategy for selling through all channels as one, so that the separate choices about selling through all channels as one pull the same way. The goal it serves is stated by the customer experience strategy record. What stands in the way is stated by the customer journey record. The approach chosen is stated by the customer journey record. What it chooses not to do is stated by nothing, because a customer journey does not say what the business leaves out. Why it should work is stated by the stakeholder profile record. Whether it works is seen from the customer journey record. It is settled, and changed, only by the decision rights record. It starts when the channel record is written. It reads the channel, segment, stakeholder profile and customer experience strategy records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the customer journey record."
export const e3_2_4_7_1: Element = {
  id: "3.2.4.7.1", level: 5, parent: E3_2_4_7,
  pcf_id: 16590,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: CustomerJourney, words: "selling through all channels as one" }, {
    end: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    approach: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "a customer journey does not say what the business leaves out" }, TEMPLATE_DRAFT),
    grounds: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    progress: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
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
