import { E3_5_3, E3_5_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, OfferRequirementOrStaffingRequest } from "../../../../shared/owed.ts";
import { CustomerRequirement } from "../../../../../records/types/customer-requirement.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 11780, name: "Refine customer requirements"
// APQC PCF 8.0, element 11780, definition: "Clarifying the details about procurement requests, such as the scope, timeline, data sources, type and characteristics and evaluation criteria for the goods or services to be delivered, and any additional terms, conditions or special requirements."
// Ours, printed from the slots below, name: "Refine each requirement of the solution a buyer asks for"
// Ours, printed from the slots below, definition: "Refine each requirement of the solution a buyer asks for, so that whoever makes the solution a buyer asks for, and whoever checks it, mean the same thing by done. What must hold is stated by the opportunity record. Where it comes from is stated by the opportunity record. What must meet it is stated by the product record and an offer, requirement or staffing request that activity 3.5.3.2 raises. By when it must hold is stated by the opportunity record. That it holds is shown by nothing, because nothing checks a buyer's requirement until the work is delivered. It is changed or dropped only by the opportunity record. It starts when a request for a proposal arrives, a request for a quote arrives or a qualified opportunity asks for a price. It reads the opportunity and product records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the opportunity and customer requirement records. It raises an offer, requirement or staffing request."
export const e3_5_3_2: Element = {
  id: "3.5.3.2", level: 4, parent: E3_5_3,
  pcf_id: 11780,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("refine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Opportunity, words: "the solution a buyer asks for" }, {
    must_hold: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: Product }, { request: OfferRequirementOrStaffingRequest, raised_by: E3_5_3_2 }], TEMPLATE_DRAFT),
    due: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    check: proposed({ none: "nothing checks a buyer's requirement until the work is delivered" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Opportunity, type: "stored", place: "inside" },
    { record: CustomerRequirement, type: "stored", place: "inside" },
    { record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
