import { E3_2_2_4, E3_2_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BrandPerformanceComputation, CommunicationStrategyDocument, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { StrategyBrief } from "../../../../../records/types/strategy-brief.record.ts";
import { Vision } from "../../../../../records/types/vision.record.ts";

// APQC PCF 8.0, element 16850, name: "Define public relations (PR) strategy"
// APQC PCF 8.0, element 16850, definition: "Deciding how to promote and maintain a favorable public image of the company in the eyes of its employees, customers, investors, suppliers, politicians or the general public. This may involve various means but is frequently conducted through publicity, education, corporate social responsibility, charitable causes or civic engagements."
// Ours, printed from the slots below, name: "Define the strategy for the business's good name with the public"
// Ours, printed from the slots below, definition: "Define the strategy for the business's good name with the public, so that the separate choices about the business's good name with the public pull the same way. The goal it serves is stated by the mission record and the vision record. What stands in the way is stated by nothing, because no record says what harms the business's name today. The approach chosen is stated by the communication strategy record and the channel record. What it chooses not to do is stated by the channel record. Why it should work is stated by the marketing brand record and the strategy brief record. Whether it works is seen from brand performance, which activity 3.2.2.4 computes. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel, mission, vision, strategy brief, marketing brand and marketing message records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the channel record. It compiles communication strategy."
export const e3_2_6_2: Element = {
  id: "3.2.6.2", level: 4, parent: E3_2_6,
  pcf_id: 16850,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Channel, words: "the business's good name with the public" }, {
    end: proposed([{ record: Mission }, { record: Vision }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what harms the business's name today" }, TEMPLATE_DRAFT),
    approach: proposed([{ record: CommunicationStrategyDocument }, { record: Channel }], TEMPLATE_DRAFT),
    gives_up: proposed({ record: Channel }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: MarketingBrand }, { record: StrategyBrief }], TEMPLATE_DRAFT),
    progress: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: CommunicationStrategyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StrategyBrief, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_2_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("how to promote and maintain a favorable public image of the company in the eyes of its employees , customers , investors , suppliers , politicians or the general public", DEFINITION_CUE, 0.92),
  arrows: derived(readersOfWhatItWrites),
};
