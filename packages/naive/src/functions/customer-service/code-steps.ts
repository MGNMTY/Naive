// Every hand-written rule of customer service, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { beachheadOrAnyCase, beachheadOrOpenCase } from "./6.1-develop-customer-service-strategy/6.1.1-define-customer-service-requirements-across-the-enterprise/has-anyone-asked.ts";
import { costEachChannel } from "./6.1-develop-customer-service-strategy/6.1.3-define-and-manage-customer-service-channel-strategy/cost-each-channel.ts";
import { anyToolConnected } from "./6.1-develop-customer-service-strategy/6.1.6-identify-and-define-customer-service-strategy-integrations/any-tool-connected.ts";
import { analyzeComplaints } from "./6.2-plan-and-manage-customer-service-contacts/6.2.3-manage-customer-complaints/6.2.3.5-analyze-customer-complaints-and-response-redressal/analyze-complaints.ts";
import { refundAuthorized } from "./6.2-plan-and-manage-customer-service-contacts/6.2.4-process-returns/6.2.4.2-process-return-and-record-reason/refund-authorized.ts";
import { recordsItsSpending } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.10-reconcile-warranty-transaction-disposition/records-its-spending.ts";
import { measureContacts } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.1-measure-customer-satisfaction-with-customer-problems-requests-and-inquiries-handling/6.5.1.2-analyze-customer-service-data-and-identify-improvement-opportunities/measure-contacts.ts";
import { moreThanOneChannel } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.3-measure-customer-satisfaction-with-products-and-services/6.5.3.3-solicit-customer-feedback-on-cross-channel-experience/more-than-one-channel.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  beachheadOrAnyCase,
  beachheadOrOpenCase,
  costEachChannel,
  anyToolConnected,
  analyzeComplaints,
  refundAuthorized,
  recordsItsSpending,
  measureContacts,
  moreThanOneChannel,
];
