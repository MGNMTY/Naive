import { E3_5_3, E3_5_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PriceTemplate, ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, OfferRequirementOrStaffingRequest, ProfitabilityComputation } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 11788, name: "Develop pricing and scheduling estimates"
// APQC PCF 8.0, element 11788, definition: "Establishing predicted delivery costs, fees and timelines."
// Ours, printed from the slots below, name: "Estimate the price of the work in a quote"
// Ours, printed from the slots below, definition: "Estimate the price of the work in a quote, so that customers find the work in a quote worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the quote record. Which customers it holds for is stated by the quote record. The costs it must cover are stated by profitability, which process 9.1.3 computes. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record. How customers answer it is seen from the quote record and the opportunity record. Its other object is the schedule for the work in a quote, so that everyone and everything the work in a quote needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the quote record. When each item starts and ends is stated by the quote record and the service offer record. Who and what each item needs is stated by an offer, requirement or staffing request that activity 3.5.3.8 raises. What must come before what is stated by nothing, because no record says which part of quoted work comes first. What gives way when two collide is stated by nothing, because no record says what gives way when quoted work collides with other work. An item is moved only by the decision rights record. It starts when the opportunity record is written. It reads the opportunity, price list, product and service offer records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the quote record."
export const e3_5_3_9: Element = {
  id: "3.5.3.9", level: 4, parent: E3_5_3,
  pcf_id: 11788,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("estimate", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: Quote, words: "the work in a quote" }, {
    amount: proposed({ record: Quote }, TEMPLATE_DRAFT),
    for: proposed({ record: Quote }, TEMPLATE_DRAFT),
    covers: proposed({ computed: ProfitabilityComputation }, TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    worked: proposed([{ record: Quote }, { record: Opportunity }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ScheduleTemplate, { of: Quote, words: "the work in a quote" }, {
      items: proposed({ record: Quote }, TEMPLATE_DRAFT),
      times: proposed([{ record: Quote }, { record: ServiceOffer }], TEMPLATE_DRAFT),
      uses: proposed({ request: OfferRequirementOrStaffingRequest, raised_by: E3_5_3_8 }, TEMPLATE_DRAFT),
      order: proposed({ none: "no record says which part of quoted work comes first" }, TEMPLATE_DRAFT),
      clash: proposed({ none: "no record says what gives way when quoted work collides with other work" }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Quote, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
