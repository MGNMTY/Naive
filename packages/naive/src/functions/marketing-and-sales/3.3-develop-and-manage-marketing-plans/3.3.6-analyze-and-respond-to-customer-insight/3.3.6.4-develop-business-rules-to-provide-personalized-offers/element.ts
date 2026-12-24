import { E3_3_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerInsight, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 16616, name: "Develop business rules to provide personalized offers"
// APQC PCF 8.0, element 16616, definition: "Creating formulas for personalized offers, purchasing recommendations and targeted advertisements for customers on the basis of previously detected purchase patterns [16615]."
// Ours, printed from the slots below, name: "Set the policy on offers fitted to one customer"
// Ours, printed from the slots below, definition: "Set the policy on offers fitted to one customer, so that every case of offers fitted to one customer is decided the same way, without asking each time. The rules are stated by the price list record. Whom and what they bind is stated by the price list record. The figures it fixes are stated by the price list record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the quote record and the sales order record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because a price list has an end date and no date for reading its offer rules again. It starts when the customer insight record is written. It reads the customer insight and price list records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_6_4: Element = {
  id: "3.3.6.4", level: 4, parent: E3_3_6,
  pcf_id: 16616,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: PriceList, words: "offers fitted to one customer" }, {
    rules: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    binds: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    limits: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: Quote }, { record: SalesOrder }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "a price list has an end date and no date for reading its offer rules again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerInsight, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide personalized offers", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
