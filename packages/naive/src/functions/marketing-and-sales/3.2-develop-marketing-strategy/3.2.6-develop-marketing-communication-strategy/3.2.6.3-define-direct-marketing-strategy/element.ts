import { E3_2_5_2, E3_2_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelPerformanceComputation, CommunicationStrategyDocument, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Consent } from "../../../../../records/types/consent.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 16851, name: "Define direct marketing strategy"
// APQC PCF 8.0, element 16851, definition: "Devising a master plan how to select potential customers or qualified clients for customized offers, and contact them on one-to-one basis through chat, phone, email or regular mail. The strategy would need to take into account that personalizing offers and contacting customers individually is an effective but resource-intensive marketing technique, and that ill-targeted offers risk at angering and alienating the contactees."
// Ours, printed from the slots below, name: "Define the strategy for offers sent straight to one customer"
// Ours, printed from the slots below, definition: "Define the strategy for offers sent straight to one customer, so that the separate choices about offers sent straight to one customer pull the same way. The goal it serves is stated by the marketing plan record. What stands in the way is stated by nothing, because no record says how many customers are put off by an offer that does not suit them. The approach chosen is stated by the communication strategy record and the channel record. What it chooses not to do is stated by nothing, because the communication strategy does not say which customers are left alone. Why it should work is stated by the channel record and the marketing message record. Whether it works is seen from channel performance, which activity 3.2.5.2 computes. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel, marketing plan and marketing message records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the channel and consent records. It compiles communication strategy."
export const e3_2_6_3: Element = {
  id: "3.2.6.3", level: 4, parent: E3_2_6,
  pcf_id: 16851,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Channel, words: "offers sent straight to one customer" }, {
    end: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says how many customers are put off by an offer that does not suit them" }, TEMPLATE_DRAFT),
    approach: proposed([{ record: CommunicationStrategyDocument }, { record: Channel }], TEMPLATE_DRAFT),
    gives_up: proposed({ none: "the communication strategy does not say which customers are left alone" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Channel }, { record: MarketingMessage }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: CommunicationStrategyDocument, type: "compiled", place: "inside" },
    { record: Consent, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: MarketingPlan, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_6 },
    { ref: Consent, source: E3_2_6 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
