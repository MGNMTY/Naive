// The activities of category 3.0 that wrote no record when the document register was drawn up, each with what became of it.
// `SPECIFIED` holds the ones whose record type exists: each writes what the specification in the folder of its element says.
// `LEFT` holds the rest, with the reason it writes nothing for now.
// What an activity fills on a record type agreed since then is in record-types-to-come/, among that type's writers.
import type { ElementId } from "../../core/element-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { EmployeeCommunication } from "../../records/types/employee-communication.record.ts";
import { Relationship } from "../../records/types/relationship.record.ts";
import * as H from "./handles.ts";
import type { Specification } from "./what-an-activity-writes.ts";
import { specification as s3_2_2_4 } from "./3.2-develop-marketing-strategy/3.2.2-develop-and-manage-brands/3.2.2.4-assess-brand-performance-management/what-it-writes.ts";
import { specification as s3_2_3_2 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.2-establish-guidelines-for-applying-pricing-and-discounting-of-products-services/what-it-writes.ts";
import { specification as s3_2_3_3 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.3-establish-pricing-targets/what-it-writes.ts";
import { specification as s3_2_3_4 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.4-approve-pricing-strategies-policies-and-targets/what-it-writes.ts";
import { specification as s3_2_5_3 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/3.2.5.3-monitor-and-report-events-influencing-factors/what-it-writes.ts";
import { specification as s3_2_5_4 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/3.2.5.4-analyze-channel-performance/what-it-writes.ts";
import { specification as s3_2_6_1 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.1-develop-customer-communication-calendar/what-it-writes.ts";
import { specification as s3_2_7_2 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/3.2.7.2-acquire-members-to-customer-loyalty-program/what-it-writes.ts";
import { specification as s3_2_7_4 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/3.2.7.4-monitor-customer-loyalty-program-benefits-to-the-enterprise-and-the-customer/what-it-writes.ts";
import { specification as s3_3_2_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.2-establish-marketing-budgets/3.3.2.4-determine-projected-roi-for-marketing-investment/what-it-writes.ts";
import { specification as s3_3_7_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.1-plan-packaging-strategy/what-it-writes.ts";
import { specification as s3_3_7_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.2-test-packaging-options/what-it-writes.ts";
import { specification as s3_3_7_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.4-refine-packaging/what-it-writes.ts";
import { specification as s3_4_2_2 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.2-design-alliance-programs-and-methods-for-selecting-and-managing-relationships/what-it-writes.ts";
import { specification as s3_4_2_3 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.3-select-alliances/what-it-writes.ts";
import { specification as s3_4_2_6 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.6-conduct-planning-activities-for-major-trade-customers/what-it-writes.ts";
import { specification as s3_4_2_7 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.7-develop-partner-and-alliance-management-strategies/what-it-writes.ts";
import { specification as s3_4_2_10 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.10-develop-promotional-and-category-management-calendars-trade-marketing-calendars/what-it-writes.ts";
import { specification as s3_4_2_12 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.12-communicate-planning-information-to-customer-teams/what-it-writes.ts";
import { specification as s3_4_5 } from "./3.4-develop-sales-strategy/3.4.5-establish-customer-management-measures/what-it-writes.ts";
import { specification as s3_5_1_7 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.7-determine-sales-resource-allocation/what-it-writes.ts";
import { specification as s3_5_2_1 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.1-select-key-customers-accounts/what-it-writes.ts";
import { specification as s3_5_2_3 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.3-manage-sales-key-account-plan/what-it-writes.ts";
import { specification as s3_5_2_4 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.4-manage-customer-relationships/what-it-writes.ts";
import { specification as s3_5_3_3 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.3-review-rfp-rfq-request/what-it-writes.ts";
import { specification as s3_5_3_5 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.5-validate-with-strategy-business-plans/what-it-writes.ts";
import { specification as s3_5_3_10 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.10-conduct-profitability-analysis/what-it-writes.ts";
import { specification as s3_5_3_11 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.11-manage-internal-reviews/what-it-writes.ts";
import { specification as s3_5_3_12 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.12-manage-internal-approvals/what-it-writes.ts";
import { specification as s3_5_5_2 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.2-provide-marketing-materials-to-sales-partners-alliances/what-it-writes.ts";
import { specification as s3_5_5_3 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.3-evaluate-partner-alliance-results/what-it-writes.ts";

export const SPECIFIED: readonly Specification[] = [
  s3_2_2_4, s3_2_3_2, s3_2_3_3, s3_2_3_4, s3_2_5_3, s3_2_5_4, s3_2_6_1, s3_2_7_2, s3_2_7_4, s3_3_2_4, s3_3_7_1, s3_3_7_2, s3_3_7_4, s3_4_2_2, s3_4_2_3, s3_4_2_6, s3_4_2_7, s3_4_2_10, s3_4_2_12, s3_4_5, s3_5_1_7, s3_5_2_1, s3_5_2_3, s3_5_2_4, s3_5_3_3, s3_5_3_5, s3_5_3_10, s3_5_3_11, s3_5_3_12, s3_5_5_2, s3_5_5_3,
];

/**
 * Why an activity is left. `computed`: its result is worked out from other records each time it is read, and a stored
 * copy would go stale. `compiled`: its result is a document drawn from records others write. `type-to-come`: the record
 * type it would write is not in the data model yet, and `needs` names it. `field-to-come`: the type is there without the
 * field, which `needs` names as `<record type>.<field>`. One that waits for a type may wait for such a field as well.
 * `to-be-built`: the record types it would write or ask for are there, `types` names them, and its work is not built.
 * `second-request-to-come`: it asks another function for something, and once somebody has answered, a change in what the
 * request rests on has to be asked for in a request of its own (EE-654), which no request can be named for yet.
 * `quiet-wait-to-come`: on an ordinary day it has nothing to do, and a run would ask a person for a record that nobody
 * has to supply, or to change one that is right.
 */
export type Left =
  | { readonly activity: ElementId; readonly why: "computed" | "compiled" | "second-request-to-come" | "quiet-wait-to-come"; readonly says: string }
  | { readonly activity: ElementId; readonly why: "type-to-come" | "field-to-come"; readonly needs: readonly string[]; readonly says: string }
  | { readonly activity: ElementId; readonly why: "to-be-built"; readonly types: readonly [RecordHandle, ...RecordHandle[]]; readonly says: string };
export const LEFT: readonly Left[] = [
  { activity: H.E3_3_3_9, why: "quiet-wait-to-come", says: "It will have a person tell each customer whose price changes, and keep that they were told. Most days no price changes." },
  { activity: H.E3_5_4_3, why: "quiet-wait-to-come", says: "It will put on each draft order the day it can be promised. An order for goods needs no service offer, and one for work needs no stock." },
  { activity: H.E3_2_4_5, why: "second-request-to-come", says: "It will ask IT for the tool a channel needs once the channel is asked for more than it can carry." },
  { activity: H.E3_3_3_10, why: "second-request-to-come", says: "It will ask Risk and compliance to apply for the approval of a price that an authority sets." },
  { activity: H.E3_3_6_5, why: "second-request-to-come", says: "It will ask a person whether to keep, change or drop an offer, and ask for a repair when customers cannot use it." },
  { activity: H.E3_3_7_3, why: "second-request-to-come", says: "It will ask Products to put the package a person chose on the product." },
  { activity: H.E3_4_3_6, why: "second-request-to-come", says: "It will ask Finance for the money that selling needs in the next quarter." },
  { activity: H.E3_4_4, why: "second-request-to-come", says: "It will ask Strategy for a sales goal, and put the measures of selling to a person." },
  { activity: H.E3_5_3_7, why: "second-request-to-come", says: "It will ask for a new service offer when none covers what a buyer needs." },
  { activity: H.E3_5_3_8, why: "second-request-to-come", says: "It will ask for the roles a bid needs and the team plan does not have." },
  { activity: H.E3_5_4_4, why: "second-request-to-come", says: "It will put the way an accepted order is filled on the order, and ask whoever fills it." },
  { activity: H.E3_2_3_1, why: "computed", says: "What each price would leave over its cost and how it sits beside what rivals ask is worked out from the tested prices, the products, the service offers, the rivals and the money summary each time it is read. The target prices that rest on it are added by 3.2.3.3 to the one decision on the pricing strategy, so nothing is written here." },
  { activity: H.E3_2_4_8, why: "compiled", says: "The roadmap is a document drawn from the channels and the planned improvements kept on each of them, and it is read there. The dated work in it belongs to projects, which another function owns, so nothing is written here." },
  { activity: H.E3_2_6_4, why: "to-be-built", types: [EmployeeCommunication], says: "It will ask the function that looks after staff for a plan of what staff are told about the marketing." },
  { activity: H.E3_3_2_2, why: "computed", says: "What marketing costs is added up from the costs on each channel, the paid services, the hours and the campaigns each time it is read, so nothing is written and a stored total cannot go stale." },
  { activity: H.E3_3_3_5, why: "computed", says: "How the prices did is worked out from the price list, the orders and the forecast each time it is read, and the reason for a new price is written by 3.3.3.6 on the next price list, so nothing is written here." },
  { activity: H.E3_3_3_11, why: "computed", says: "How our prices sit beside those of rivals is worked out from the price list and the prices read on the competitor records each time it is read, and a study of rival prices is written under 3.1, so nothing is written here." },
  { activity: H.E3_3_4_6, why: "computed", says: "How a promotion did is counted from the campaign, the exchanges and the possible sales each time it is read, and the lessons drawn from it are written on the campaign by 3.3.4.8, so nothing is written here." },
  { activity: H.E3_3_5_1, why: "computed", says: "What a customer is worth over the years is worked out from what they have ordered and how long customers stay, each time it is asked for. The orders are there to read today, while how long a customer stays belongs on the relationship, which no activity here writes for a customer yet. Nothing is written, because a stored figure would go out of date with the next order." },
  { activity: H.E3_3_5_2, why: "computed", says: "The trend in what each customer spends is worked out from the dates and totals of the sales orders each time it is asked for, so nothing is written." },
  { activity: H.E3_3_5_3, why: "computed", says: "The shares of customers kept and lost are worked out from the customer relationships each time they are asked for. No activity here writes one for a customer yet, so until one does only who has stopped ordering can be read, from the sales orders. Nothing is written here, because a stored share would go out of date with the next customer who leaves." },
  { activity: H.E3_3_5_4, why: "computed", says: "How customers behave and how satisfied they are is worked out each time it is asked for, from the support cases and from the answers customers give to surveys, which Customer Service keeps. The customer accounts say how closely each is looked after and what was agreed with it. Nothing is written here." },
  { activity: H.E3_3_6_2, why: "computed", says: "What visitors do on the website is worked out from the customer journeys, the sitemap and the exchanges each time it is read, and the change to make to a path is written on the customer journey by 3.2.4.7, so nothing is written here." },
  { activity: H.E3_3_6_3, why: "computed", says: "The patterns in what customers buy are worked out from the orders each time they are read, and a customer group or a study that follows from them is written under 3.1, so nothing is written here." },
  { activity: H.E3_4_1_1, why: "compiled", says: "The register of past and open orders is a list read from the sales orders themselves, so nothing is written a second time." },
  { activity: H.E3_4_1_2, why: "computed", says: "How sales move in each group of customers is worked out from the sales orders each time it is asked for. An order names its customer and not a group, so each customer is placed by the definition written on the segment. Nothing is written." },
  { activity: H.E3_4_1_3, why: "computed", says: "The sales forecast is worked out from the open opportunities and past sales orders each time one of them changes, so nothing is written." },
  { activity: H.E3_4_1_4, why: "computed", says: "What each promotion added to sales is worked out from the campaigns and the sales orders, and nothing is written here because the lessons a promotion taught are kept on the campaign by activity 3.3.4.8." },
  { activity: H.E3_4_2_1, why: "to-be-built", types: [Relationship], says: "It will propose a relationship with each company worth selling together with, found from the channels, segments and competitors." },
  { activity: H.E3_4_3_1, why: "computed", says: "Each product's share of its market is worked out from the sales orders and the market counts each time it is asked for, so nothing is written." },
  { activity: H.E3_4_3_2, why: "computed", says: "The income to expect from each product is worked out from how many the sales forecast expects to sell and the price and discounts on the price list, and set beside what the sales orders show was really sold, so nothing is written." },
  { activity: H.E3_4_3_3, why: "computed", says: "The cost of each extra unit sold is worked out from the materials on the bill of materials, the commission and other charges on the channel, the freight on the shipments and the units in the sales forecast. Each of those is kept on its own record, so nothing is written here. What the labor in one unit costs is on no record yet." },
  { activity: H.E3_4_3_4, why: "computed", says: "The steady costs of selling are worked out from the lines of the budget, the rent on the leases, and what each fixed asset cost and how long it lasts. Finance keeps the budget and Assets keeps the other two, so nothing is written here. No record says yet up to what sales volume a cost stays the same." },
  { activity: H.E3_4_3_5, why: "computed", says: "The profit to expect from sales is worked out from the income and the costs beside it in the sales budget proposal, so nothing is written." },
  { activity: H.E3_5_1_1, why: "to-be-built", types: [Relationship], says: "It will propose a relationship with each person or company that might buy. A sale is opened only once someone shows interest (3.5.1.2)." },
  { activity: H.E3_5_5_4, why: "to-be-built", types: [Relationship], says: "It will keep the details of each sales partner on the relationship. The partner record that exists is External Relationships' to write. The notice to end an agreement has its place on the contract with that partner, and nothing writes it there yet." },
];
