// The activities of category 3.0 that write no record today, each with what is to happen to it.
// `SPECIFIED` holds the ones whose record type exists: what each is to write is in the folder of its element.
// `LEFT` holds the rest, with the reason it writes nothing for now.
import type { ElementId } from "../../core/element-id.ts";
import * as H from "./handles.ts";
import type { Specification } from "./what-an-activity-writes.ts";
import { specification as s3_2_2_4 } from "./3.2-develop-marketing-strategy/3.2.2-develop-and-manage-brands/3.2.2.4-assess-brand-performance-management/what-it-writes.ts";
import { specification as s3_2_3_2 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.2-establish-guidelines-for-applying-pricing-and-discounting-of-products-services/what-it-writes.ts";
import { specification as s3_2_3_3 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.3-establish-pricing-targets/what-it-writes.ts";
import { specification as s3_2_3_4 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.4-approve-pricing-strategies-policies-and-targets/what-it-writes.ts";
import { specification as s3_2_4_5 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.5-identify-required-channel-capabilities/what-it-writes.ts";
import { specification as s3_2_5_3 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/3.2.5.3-monitor-and-report-events-influencing-factors/what-it-writes.ts";
import { specification as s3_2_5_4 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/3.2.5.4-analyze-channel-performance/what-it-writes.ts";
import { specification as s3_2_6_1 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.1-develop-customer-communication-calendar/what-it-writes.ts";
import { specification as s3_2_7_2 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/3.2.7.2-acquire-members-to-customer-loyalty-program/what-it-writes.ts";
import { specification as s3_2_7_4 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/3.2.7.4-monitor-customer-loyalty-program-benefits-to-the-enterprise-and-the-customer/what-it-writes.ts";
import { specification as s3_3_2_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.2-establish-marketing-budgets/3.3.2.4-determine-projected-roi-for-marketing-investment/what-it-writes.ts";
import { specification as s3_3_3_10 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.10-achieve-regulatory-approval-for-pricing/what-it-writes.ts";
import { specification as s3_3_6_5 } from "./3.3-develop-and-manage-marketing-plans/3.3.6-analyze-and-respond-to-customer-insight/3.3.6.5-monitor-effectiveness-of-personalized-offers-and-adjust-offers-accordingly/what-it-writes.ts";
import { specification as s3_3_7_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.1-plan-packaging-strategy/what-it-writes.ts";
import { specification as s3_3_7_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.2-test-packaging-options/what-it-writes.ts";
import { specification as s3_3_7_3 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.3-execute-packaging-strategy/what-it-writes.ts";
import { specification as s3_3_7_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.4-refine-packaging/what-it-writes.ts";
import { specification as s3_4_2_2 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.2-design-alliance-programs-and-methods-for-selecting-and-managing-relationships/what-it-writes.ts";
import { specification as s3_4_2_3 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.3-select-alliances/what-it-writes.ts";
import { specification as s3_4_2_6 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.6-conduct-planning-activities-for-major-trade-customers/what-it-writes.ts";
import { specification as s3_4_2_7 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.7-develop-partner-and-alliance-management-strategies/what-it-writes.ts";
import { specification as s3_4_2_10 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.10-develop-promotional-and-category-management-calendars-trade-marketing-calendars/what-it-writes.ts";
import { specification as s3_4_2_12 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.12-communicate-planning-information-to-customer-teams/what-it-writes.ts";
import { specification as s3_4_3_6 } from "./3.4-develop-sales-strategy/3.4.3-establish-overall-sales-budgets/3.4.3.6-create-budget/what-it-writes.ts";
import { specification as s3_4_4 } from "./3.4-develop-sales-strategy/3.4.4-establish-sales-goals-and-measures/what-it-writes.ts";
import { specification as s3_4_5 } from "./3.4-develop-sales-strategy/3.4.5-establish-customer-management-measures/what-it-writes.ts";
import { specification as s3_5_1_7 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.7-determine-sales-resource-allocation/what-it-writes.ts";
import { specification as s3_5_2_1 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.1-select-key-customers-accounts/what-it-writes.ts";
import { specification as s3_5_2_3 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.3-manage-sales-key-account-plan/what-it-writes.ts";
import { specification as s3_5_2_4 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.4-manage-customer-relationships/what-it-writes.ts";
import { specification as s3_5_3_3 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.3-review-rfp-rfq-request/what-it-writes.ts";
import { specification as s3_5_3_5 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.5-validate-with-strategy-business-plans/what-it-writes.ts";
import { specification as s3_5_3_7 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.7-develop-solution-and-delivery-approach/what-it-writes.ts";
import { specification as s3_5_3_8 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.8-identify-staffing-requirements/what-it-writes.ts";
import { specification as s3_5_3_10 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.10-conduct-profitability-analysis/what-it-writes.ts";
import { specification as s3_5_3_11 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.11-manage-internal-reviews/what-it-writes.ts";
import { specification as s3_5_3_12 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.12-manage-internal-approvals/what-it-writes.ts";
import { specification as s3_5_4_3 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.3-determine-availability/what-it-writes.ts";
import { specification as s3_5_4_4 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.4-determine-fulfillment-process/what-it-writes.ts";
import { specification as s3_5_5_2 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.2-provide-marketing-materials-to-sales-partners-alliances/what-it-writes.ts";
import { specification as s3_5_5_3 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.3-evaluate-partner-alliance-results/what-it-writes.ts";

export const SPECIFIED: readonly Specification[] = [
  s3_2_2_4, s3_2_3_2, s3_2_3_3, s3_2_3_4, s3_2_4_5, s3_2_5_3, s3_2_5_4, s3_2_6_1, s3_2_7_2, s3_2_7_4, s3_3_2_4, s3_3_3_10, s3_3_6_5, s3_3_7_1, s3_3_7_2, s3_3_7_3, s3_3_7_4, s3_4_2_2, s3_4_2_3, s3_4_2_6, s3_4_2_7, s3_4_2_10, s3_4_2_12, s3_4_3_6, s3_4_4, s3_4_5, s3_5_1_7, s3_5_2_1, s3_5_2_3, s3_5_2_4, s3_5_3_3, s3_5_3_5, s3_5_3_7, s3_5_3_8, s3_5_3_10, s3_5_3_11, s3_5_3_12, s3_5_4_3, s3_5_4_4, s3_5_5_2, s3_5_5_3,
];

/**
 * Why an activity is left. `computed`: its result is worked out from other records each time it is read, and a stored
 * copy would go stale. `compiled`: its result is a document drawn from records others write. `type-to-come`: the record
 * type it would write is not in the data model yet, and `needs` names it. `field-to-come`: the type is there without the
 * field, which `needs` names as `<record type>.<field>`.
 */
export type Left =
  | { readonly activity: ElementId; readonly why: "computed" | "compiled"; readonly says: string }
  | { readonly activity: ElementId; readonly why: "type-to-come" | "field-to-come"; readonly needs: readonly string[]; readonly says: string };
export const LEFT: readonly Left[] = [
  { activity: H.E3_2_3_1, why: "computed", says: "What each price would leave over its cost and how it sits beside what rivals ask is worked out from the tested prices, the products, the service offers, the rivals and the money summary each time it is read. The prices worth choosing from are written by 3.2.3.3, as the choices of its decision, so nothing is written here." },
  { activity: H.E3_2_4_8, why: "compiled", says: "The roadmap is a document drawn from the channels and the planned improvements kept on each of them, and it is read there. The dated work in it belongs to projects, which another function owns, so nothing is written here." },
  { activity: H.E3_2_6_4, why: "type-to-come", needs: ["employee-communication"], says: "Its result is a request to the function that looks after staff, for a plan of what staff are told, and that plan is not in the data model yet, so there is nothing a request could ask for and nothing is written now." },
  { activity: H.E3_3_2_2, why: "computed", says: "What marketing costs is added up from the costs on each channel, the paid services, the hours and the campaigns each time it is read, so nothing is written and a stored total cannot go stale." },
  { activity: H.E3_3_3_5, why: "computed", says: "How the prices did is worked out from the price list, the orders and the forecast each time it is read, and the reason for a new price is written by 3.3.3.6 on the next price list, so nothing is written here." },
  { activity: H.E3_3_3_9, why: "compiled", says: "The notice is drawn from the new price list and the one it replaces, where 3.3.3.4 and 3.3.3.6 already write the prices, the first day and the reason for each change, and a person sends it, so nothing is written here." },
  { activity: H.E3_3_3_11, why: "computed", says: "How our prices sit beside those of rivals is worked out from the price list and the prices read on the competitor records each time it is read, and a study of rival prices is written under 3.1, so nothing is written here." },
  { activity: H.E3_3_4_6, why: "computed", says: "How a promotion did is counted from the campaign, the exchanges and the possible sales each time it is read, and the lessons drawn from it are written on the campaign by 3.3.4.8, so nothing is written here." },
  { activity: H.E3_3_5_1, why: "computed", says: "What a customer is worth over the years is worked out from the sales orders each time it is asked for, and nothing is written because a stored figure would go out of date with the next order." },
  { activity: H.E3_3_5_2, why: "computed", says: "The trend in what each customer spends is worked out from the dates and totals of the sales orders each time it is asked for, so nothing is written." },
  { activity: H.E3_3_5_3, why: "computed", says: "The shares of customers kept and lost are worked out from the customer relationships and the sales orders each time they are asked for, so nothing is written; why a customer left will be kept on the customer's own record, which other activities write." },
  { activity: H.E3_3_5_4, why: "computed", says: "The picture of how customers behave and how satisfied they are is worked out from the support cases and the other customer records each time it is asked for, so nothing is written." },
  { activity: H.E3_3_6_2, why: "computed", says: "What visitors do on the website is worked out from the customer journeys, the sitemap and the exchanges each time it is read, and the change to make to a path is written on the customer journey by 3.2.4.7, so nothing is written here." },
  { activity: H.E3_3_6_3, why: "computed", says: "The patterns in what customers buy are worked out from the orders each time they are read, and a customer group or a study that follows from them is written under 3.1, so nothing is written here." },
  { activity: H.E3_4_1_1, why: "compiled", says: "The register of past and open orders is a list read from the sales orders themselves, so nothing is written a second time." },
  { activity: H.E3_4_1_2, why: "computed", says: "How sales move in each group of customers is worked out from the sales orders and the segments each time it is asked for, so nothing is written." },
  { activity: H.E3_4_1_3, why: "computed", says: "The sales forecast is worked out from the open opportunities and past sales orders each time one of them changes, so nothing is written." },
  { activity: H.E3_4_1_4, why: "computed", says: "What each promotion added to sales is worked out from the campaigns and the sales orders, and nothing is written here because the lessons a promotion taught are kept on the campaign by activity 3.3.4.8." },
  { activity: H.E3_4_2_1, why: "type-to-come", needs: ["relationship"], says: "A company worth selling together with is a relationship at its first stage, and that type does not exist yet; the channels, segments and competitors it is found from are read where they are, and nothing is written in its place." },
  { activity: H.E3_4_2_4, why: "type-to-come", needs: ["customer-account"], says: "The strategy for one reseller, with its goals, measures and days, belongs on that customer's account, a type that does not exist yet, and no other record can say which reseller a goal is for." },
  { activity: H.E3_4_2_8, why: "type-to-come", needs: ["partner-agreement"], says: "The goals set with a partner, with the places and buyers it covers, belong on the agreement with that partner, a type that does not exist yet; a goal of the business is Strategy's to write and cannot name a partner." },
  { activity: H.E3_4_2_9, why: "type-to-come", needs: ["partner-agreement"], says: "The signed agreement is the result, and its type does not exist yet; the contract that binds in law belongs to another function, which writes it." },
  { activity: H.E3_4_2_11, why: "type-to-come", needs: ["customer-account"], says: "The sales plan for one customer, with its goals, steps, owners and days, belongs on that customer's account, a type that does not exist yet; what the customer bought is read from its sales orders and never copied." },
  { activity: H.E3_4_3_1, why: "computed", says: "Each product's share of its market is worked out from the sales orders and the market counts each time it is asked for, so nothing is written." },
  { activity: H.E3_4_3_2, why: "computed", says: "The income to expect from each product is worked out from the sales forecast, the sales orders and the products, so nothing is written." },
  { activity: H.E3_4_3_3, why: "computed", says: "The cost of each extra unit sold is worked out from the money summary and the sales forecast, and Finance keeps the costs themselves, so nothing is written." },
  { activity: H.E3_4_3_4, why: "computed", says: "The steady costs of selling are worked out from the money summary, and Finance keeps the costs themselves, so nothing is written." },
  { activity: H.E3_4_3_5, why: "computed", says: "The profit to expect from sales is worked out from the income and the costs beside it in the sales budget proposal, so nothing is written." },
  { activity: H.E3_5_1_1, why: "type-to-come", needs: ["relationship"], says: "Its result is a proposed relationship with each person or company that might buy; the relationship type is not in the data model yet, and a sale is opened only once someone shows interest (3.5.1.2), so nothing is written now." },
  { activity: H.E3_5_2_2, why: "type-to-come", needs: ["customer-account"], says: "Its result is the plan for keeping and growing one key customer, with its goals, steps and people, which belongs on the customer account; that type is not in the data model yet, and the sales in the plan are read from the opportunities, so nothing is written now." },
  { activity: H.E3_5_2_5, why: "type-to-come", needs: ["customer-account", "customer-merge"], says: "Its result is one clean account for each customer and a note of any two that were joined; neither type is in the data model yet, and the rules for the data are kept by other functions, so nothing is written now." },
  { activity: H.E3_5_3_4, why: "field-to-come", needs: ["opportunity.rivals"], says: "Its result is who else is likely to bid on one sale, how each rival's offer compares with ours and what each may ask for the work. That belongs beside the sale it is about, and the opportunity has no field for it yet; published prices stay on the competitor records, which Strategy owns." },
  { activity: H.E3_5_4_2, why: "type-to-come", needs: ["customer-account"], says: "Its result is the account details an order needs, such as whom to deal with, how to write to them and the usual payment terms, which belong on the customer account; that type is not in the data model yet, and what they bought is read from the orders, so nothing is written now." },
  { activity: H.E3_5_5_4, why: "type-to-come", needs: ["relationship"], says: "Its result is the kept details of each sales partner on the relationship; that type is not in the data model yet, and the partner record that exists belongs to another function, so nothing is written now." },
];
