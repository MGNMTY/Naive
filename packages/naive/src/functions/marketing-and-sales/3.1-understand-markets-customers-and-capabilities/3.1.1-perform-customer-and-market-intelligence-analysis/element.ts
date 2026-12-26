import { BUSINESS } from "../../../../core/element-id.ts";
import { E3_1, E3_1_2, E3_2_1, E3_2_2, E3_2_3, E3_2_6, E3_3_3 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InformationTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_1, E2_2_2, E2_2_3, E2_3_1 } from "../../../products/handles.ts";
import { AccessAndRetentionDecision, AddCompetitorRequest, ConsentLimitsControl, MarketShare, MarketShareComputation, MarketingAndSalesAgent, StakeholderProfile } from "../../../shared/owed.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_2_8, E1_3_1 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../../records/types/market-analysis.record.ts";
import { MarketAnatomy } from "../../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../../records/types/market-study.record.ts";
import { MarketingPlan } from "../../../../records/types/marketing-plan.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { ValidationInterview } from "../../../../records/types/validation-interview.record.ts";

const CustomerStakeholderProfileApproved = owed("customer-stakeholder-profile-approved", "trigger", "an event with no module yet", "the customer stakeholder profile is approved");
const StudyReviewDue = owed("study-review-due", "trigger", "a schedule with no module yet", "a study's review date falls due");

// APQC PCF 8.0, element 10106, name: "Perform customer and market intelligence analysis"
// APQC PCF 8.0, element 10106, definition: "Gathering intelligence on the market and customers. Closely examine the inherent attributes and collective behavior of the various market and customer segments. Track trends in the market. Determine what drives the customers to make purchasing decisions in order to identify opportunities in the market."
// Ours, printed from the slots below, name: "Gather and analyze the information about the customers, competitors and trends in each market"
// Ours, printed from the slots below, definition: "Gather and analyze the information about the customers, competitors and trends in each market, so that anyone who may see it can rely on what is on record about the customers, competitors and trends in each market. What it says is stated by the market anatomy record, the market study record and the segment record. Where it comes from is stated by the market study record. What it is used for is stated by the market study record and the marketing plan record. That it is right is shown by the market study record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the stakeholder profile, market analysis, industry anatomy, competitor, product, validation interview and sales order records. It is held to the publication policy and consent rule records. The marketing and sales agent performs it. It writes the market anatomy, market study, segment and ranking records. It raises a request to add competitor. It computes market share."
export const e3_1_1: Element = {
  id: "3.1.1", level: 3, parent: E3_1,
  pcf_id: 10106,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.41), content: proposed("gather and analyze", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: MarketAnatomy, words: "the customers, competitors and trends in each market" }, {
    holds: proposed([{ record: MarketAnatomy }, { record: MarketStudy }, { record: Segment }], TEMPLATE_DRAFT),
    source: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: MarketStudy }, { record: MarketingPlan }], TEMPLATE_DRAFT),
    correct: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketAnatomy, type: "stored", place: "inside" },
    { record: MarketStudy, type: "stored", place: "inside" },
    { record: Segment, type: "stored", place: "inside" },
    { record: MarketShare, type: "computed", place: "inside", by: MarketShareComputation },
    { record: AddCompetitorRequest, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ConsentLimitsControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CustomerStakeholderProfileApproved },
    { kind: "schedule", ref: StudyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("identify opportunities in the market", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: proposed([{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_2_2,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E3_3_3,"kind":"input"}], PAIRWISE_ARROWS, 1),
};
