import { E3_3_3, E3_3_3_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PriceChangeNoticeDocument, PricingPerformanceComputation } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 11497, name: "Communicate and implement price changes"
// APQC PCF 8.0, element 11497, definition: "Assigning new prices or pricing adjustments to products or services to replace the original base prices. Update the prices in product catalogs and databases, and disseminate the information through all involved distribution and marketing channels."
// Ours, printed from the slots below, name: "Send out the communication about each price change"
// Ours, printed from the slots below, definition: "Send out the communication about each price change, so that the people each price change matters to know what they need to know, in time to use it. Whom it is for is stated by the price list record and the channel record. What it says is stated by the price change notice record. In whose name it is sent is stated by nothing, because the notice does not say in whose name it goes out. Where and when it reaches them is stated by the channel record. What it changed is seen from pricing performance, which activity 3.3.3.5 computes. It goes out only once approved by the decision rights record. It starts when the price list record is written. It reads the price list and sales order records. It is held to the decision record and decision rights records. The founder performs it. It writes the interaction record. It compiles price change notice."
export const e3_3_3_9: Element = {
  id: "3.3.3.9", level: 4, parent: E3_3_3,
  pcf_id: 11497,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("send out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: PriceChangeNoticeDocument, words: "each price change" }, {
    audience: proposed([{ record: PriceList }, { record: Channel }], TEMPLATE_DRAFT),
    message: proposed({ record: PriceChangeNoticeDocument }, TEMPLATE_DRAFT),
    sender: proposed({ none: "the notice does not say in whose name it goes out" }, TEMPLATE_DRAFT),
    channel: proposed({ record: Channel }, TEMPLATE_DRAFT),
    effect: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PriceChangeNoticeDocument, type: "compiled", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to replace the original base prices", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
