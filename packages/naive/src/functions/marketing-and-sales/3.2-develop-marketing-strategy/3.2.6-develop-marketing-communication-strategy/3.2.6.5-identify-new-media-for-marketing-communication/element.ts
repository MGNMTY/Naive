import { E3_2_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";

// APQC PCF 8.0, element 16853, name: "Identify new media for marketing communication"
// APQC PCF 8.0, element 16853, definition: "Finding emerging media based on digital or other technologies that would enable the company to increase the speed and volume of marketing communications, to make communications more interactive and to customize promotional messages more easily to the target audience, thus rendering them more effective."
// Ours, printed from the slots below, name: "Find each idea for a new medium to reach customers through"
// Ours, printed from the slots below, definition: "Find each idea for a new medium to reach customers through, so that a good idea for a new medium to reach customers through is not lost, and a weak one is dropped early. The thing itself is stated by the channel record. Who had it is stated by nothing, because a channel record does not say who thought of it. The need it would meet is stated by the marketing plan record. What it could be worth is stated by nothing, because a channel has a cost and no estimate of what it could bring in. The cheapest way to find out is stated by the channel record. Whether it is taken up, kept or dropped is stated by the channel record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel and marketing plan records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_6_5: Element = {
  id: "3.2.6.5", level: 4, parent: E3_2_6,
  pcf_id: 16853,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Channel, words: "a new medium to reach customers through" }, {
    what: proposed({ record: Channel }, TEMPLATE_DRAFT),
    from: proposed({ none: "a channel record does not say who thought of it" }, TEMPLATE_DRAFT),
    need: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    worth: proposed({ none: "a channel has a cost and no estimate of what it could bring in" }, TEMPLATE_DRAFT),
    test: proposed({ record: Channel }, TEMPLATE_DRAFT),
    fate: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: MarketingPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
