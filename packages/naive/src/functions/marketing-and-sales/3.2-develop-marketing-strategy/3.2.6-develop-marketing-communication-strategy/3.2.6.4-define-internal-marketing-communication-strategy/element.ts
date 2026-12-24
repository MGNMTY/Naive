import { E3_2_6, E3_2_6_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InternalCommunicationRequest, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { StrategyBrief } from "../../../../../records/types/strategy-brief.record.ts";
import { Vision } from "../../../../../records/types/vision.record.ts";

// APQC PCF 8.0, element 16852, name: "Define internal marketing communication strategy"
// APQC PCF 8.0, element 16852, definition: "Developing a program to promote the objectives, values, products and services of the company to its employees by treating them as potential customers, in order to extend company client base, increase employee engagement or to foster brand advocacy."
// Ours, printed from the slots below, name: "Define the strategy for winning staff over to the business's own products and aims"
// Ours, printed from the slots below, definition: "Define the strategy for winning staff over to the business's own products and aims, so that the separate choices about winning staff over to the business's own products and aims pull the same way. The goal it serves is stated by the mission record and the vision record. What stands in the way is stated by nothing, because no record says how well staff know the products and the aims today. The approach chosen is stated by an internal communication request that activity 3.2.6.4 raises. What it chooses not to do is stated by nothing, because the request to reach staff does not say what is left out. Why it should work is stated by the strategy brief record. Whether it works is seen from nothing, because no record counts whether staff buy or recommend the products. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the mission, vision, strategy brief and marketing message records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It raises an internal communication request."
export const e3_2_6_4: Element = {
  id: "3.2.6.4", level: 4, parent: E3_2_6,
  pcf_id: 16852,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: E3_2_6_4, words: "winning staff over to the business's own products and aims" }, {
    end: proposed([{ record: Mission }, { record: Vision }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says how well staff know the products and the aims today" }, TEMPLATE_DRAFT),
    approach: proposed({ request: InternalCommunicationRequest, raised_by: E3_2_6_4 }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "the request to reach staff does not say what is left out" }, TEMPLATE_DRAFT),
    grounds: proposed({ record: StrategyBrief }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no record counts whether staff buy or recommend the products" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InternalCommunicationRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StrategyBrief, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
