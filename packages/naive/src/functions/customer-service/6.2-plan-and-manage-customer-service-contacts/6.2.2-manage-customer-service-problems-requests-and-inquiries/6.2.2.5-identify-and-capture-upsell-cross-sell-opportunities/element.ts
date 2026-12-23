import { E6_2_2, E6_2_2_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SalesOpportunity } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, OpenOpportunityRequest } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Activity } from "../../../../../records/types/activity.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 16928, name: "Identify and capture upsell/cross-sell opportunities"
// APQC PCF 8.0, element 16928, definition: "Utilizing customer inquiries as opportunities to either provide a comparable service to the one in question, offer additional complimentary service, or suggest a service that is better than what was initially offered."
// Ours, printed from the slots below, name: "Identify each sales opportunity with a customer who contacts customer service"
// Ours, printed from the slots below, definition: "Identify each sales opportunity with a customer who contacts customer service, so that the business spends its selling time on the sales to a customer who contacts customer service it can win and wants to win. Who may buy is stated by the support case record and the relationship record. What they want to solve is stated by the support case record. What is offered, and at what price, is stated by the product record and the price list record. Who decides on their side, and by when, is stated by the opportunity record. Its likelihood is stated by the opportunity record. What it is worth to the business is stated by the opportunity record. What happens next is stated by a request to open opportunity that activity 6.2.2.6 raises. It starts when a customer request opens on a support channel or a question cluster's help article is approved and its open requests wait. It reads the support case, activity, product and relationship records. It is held to the support policy, consent and publication policy records. The customer service agent performs it. It writes the support case record."
export const e6_2_2_5: Element = {
  id: "6.2.2.5", level: 4, parent: E6_2_2,
  pcf_id: 16928,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SalesOpportunity, { of: SupportCase, words: "a customer who contacts customer service" }, {
    customer: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    offer: proposed([{ record: Product }, { record: PriceList }], TEMPLATE_DRAFT),
    buyer: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    chance: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ request: OpenOpportunityRequest, raised_by: E6_2_2_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
