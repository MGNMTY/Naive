import { E3_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";

// APQC PCF 8.0, element 20018, name: "Revise bid/proposal/quote"
// APQC PCF 8.0, element 20018, definition: "Amending bids, proposals or quotes with more accurate time, cost or delivery estimates."
// Ours, printed from the slots below, name: "Make each change to a quote already sent"
// Ours, printed from the slots below, definition: "Make each change to a quote already sent, so that a quote already sent is altered on purpose, and what depended on the old way still works. What is altered is stated by the quote record. Why it is made is stated by the opportunity record. Whom and what it touches is stated by the opportunity record and the quote record. What could go wrong is stated by nothing, because no record says what a revised quote could upset. How it is undone is stated by the quote record. It is approved only by the decision rights record. That it took hold is shown by the quote record. It starts when the opportunity record is written. It reads the quote, opportunity and price list records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the quote record."
export const e3_5_3_14: Element = {
  id: "3.5.3.14", level: 4, parent: E3_5_3,
  pcf_id: 20018,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Quote, words: "a quote already sent" }, {
    from_to: proposed({ record: Quote }, TEMPLATE_DRAFT),
    reason: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    touches: proposed([{ record: Opportunity }, { record: Quote }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a revised quote could upset" }, TEMPLATE_DRAFT),
    back: proposed({ record: Quote }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Quote }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Quote, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
