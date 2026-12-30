import { E3_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate, PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, OfferRequirementOrStaffingRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ServiceSolution } from "../../../../../records/types/service-solution.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20015, name: "Develop solution and delivery approach"
// APQC PCF 8.0, element 20015, definition: "Creating a plan with detailed steps about how produce and deliver the goods or services."
// Ours, printed from the slots below, name: "Develop the design of the solution offered to one buyer"
// Ours, printed from the slots below, definition: "Develop the design of the solution offered to one buyer, so that whoever makes the solution offered to one buyer knows what to make, and it does what it is for once made. What it must do is stated by the opportunity record. Its parts, and how they fit, are stated by the service offer record, the product record and the product capability record. How it behaves in use is stated by the product capability record. What it must stay within is stated by the opportunity record and the service offer record. Why this was chosen is stated by nothing, because no record says why one solution was chosen for a buyer over another. That it works is shown by the product capability record. It is approved only by the decision rights record. Its other object is the plan for making and delivering the solution offered to one buyer, so that those who work on making and delivering the solution offered to one buyer reach one result by a date, and each knows their part. The result it is meant to reach is stated by the opportunity record. The work that gets there is stated by the service offer record. Who does each part is stated by the team plan record. By when each part is done is stated by the service offer record. The money and hours it may use are stated by nothing, because no record says what delivering one buyer's solution may cost before it is quoted. What it takes for granted is stated by the service offer record. Whether it is on course is seen from nothing, because delivery has not begun, so there is no progress to see. It is approved only by the decision rights record. It starts when the opportunity record is written. It reads the opportunity, service offer, product and product capability records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the service solution record. It raises an offer, requirement or staffing request."
export const e3_5_3_7: Element = {
  id: "3.5.3.7", level: 4, parent: E3_5_3,
  pcf_id: 20015,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: Opportunity, words: "the solution offered to one buyer" }, {
    does: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ServiceOffer }, { record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    behaves: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Opportunity }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one solution was chosen for a buyer over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PlanTemplate, { of: ServiceOffer, words: "making and delivering the solution offered to one buyer" }, {
      result: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
      work: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
      who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      dates: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
      cost: proposed({ none: "no record says what delivering one buyer's solution may cost before it is quoted" }, TEMPLATE_DRAFT),
      assumptions: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
      progress: proposed({ none: "delivery has not begun, so there is no progress to see" }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: [
    { record: ServiceSolution, type: "stored", place: "inside" },
    { record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
