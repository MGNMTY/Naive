import { E6_2_2, E6_2_2_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SalesOpportunity } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, OpenOpportunityRequest } from "../../../../shared/owed.ts";
import { Consent } from "../../../../../records/types/consent.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Relationship } from "../../../../../records/types/relationship.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 16937, name: "Deliver opportunity to sales team"
// APQC PCF 8.0, element 16937, definition: "Providing possible sales leads to the sales team in an effort to garner more business opportunities."
// Ours, printed from the slots below, name: "Hand over each sales opportunity with a customer who asked for help and wants to buy more"
// Ours, printed from the slots below, definition: "Hand over each sales opportunity with a customer who asked for help and wants to buy more, so that the business spends its selling time on the sales to a customer who asked for help and wants to buy more it can win and wants to win. Who may buy is stated by the support case record and the relationship record. What they want to solve is stated by the support case record. What is offered, and at what price, is stated by the product record and the price list record. Who decides on their side, and by when, is stated by the opportunity record. Its likelihood is stated by the opportunity record. What it is worth to the business is stated by the opportunity record. What happens next is stated by a request to open opportunity that activity 6.2.2.6 raises and the opportunity record. It starts when the support case record is written. It reads the support case and relationship records. It is held to the support policy, consent and publication policy records. The customer service agent performs it. It writes the consent and request records. It raises a request to open opportunity."
export const e6_2_2_6: Element = {
  id: "6.2.2.6", level: 4, parent: E6_2_2,
  pcf_id: 16937,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("hand over", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SalesOpportunity, { of: Opportunity, words: "a customer who asked for help and wants to buy more" }, {
    customer: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    offer: proposed([{ record: Product }, { record: PriceList }], TEMPLATE_DRAFT),
    buyer: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    chance: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed([{ request: OpenOpportunityRequest, raised_by: E6_2_2_6 }, { record: Opportunity }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OpenOpportunityRequest, type: "stored", place: "inside" },
    { record: Consent, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
