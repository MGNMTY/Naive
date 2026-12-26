import { E3_5_3, E3_5_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, OfferRequirementOrStaffingRequest } from "../../../../shared/owed.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 11787, name: "Identify staffing requirements"
// APQC PCF 8.0, element 11787, definition: "Determining the needs for internal resources and vacancies."
// Ours, printed from the slots below, name: "Identify each role in the team that would deliver a bid"
// Ours, printed from the slots below, definition: "Identify each role in the team that would deliver a bid, so that every part of the team that would deliver a bid has one holder who knows it is theirs. What its holder answers for is stated by the team plan record and an offer, requirement or staffing request that activity 3.5.3.8 raises. What its holder may decide is stated by the team plan record. What its holder must be able to do is stated by an offer, requirement or staffing request that activity 3.5.3.8 raises. Who holds it is stated by the team plan record. Who oversees it is stated by nothing, because the team plan does not say who oversees each role. Who stands in is stated by nothing, because the team plan does not say who stands in. It starts when the opportunity record is written. It reads the opportunity and team plan records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It raises an offer, requirement or staffing request."
export const e3_5_3_8: Element = {
  id: "3.5.3.8", level: 4, parent: E3_5_3,
  pcf_id: 11787,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: TeamPlan, words: "the team that would deliver a bid" }, {
    does: proposed([{ record: TeamPlan }, { request: OfferRequirementOrStaffingRequest, raised_by: E3_5_3_8 }], TEMPLATE_DRAFT),
    may: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    needs: proposed({ request: OfferRequirementOrStaffingRequest, raised_by: E3_5_3_8 }, TEMPLATE_DRAFT),
    holder: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    reports_to: proposed({ none: "the team plan does not say who oversees each role" }, TEMPLATE_DRAFT),
    cover: proposed({ none: "the team plan does not say who stands in" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
