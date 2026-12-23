// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e6 } from "./element.ts";
import { e6_1 } from "./6.1-develop-customer-service-strategy/element.ts";
import { e6_1_1 } from "./6.1-develop-customer-service-strategy/6.1.1-define-customer-service-requirements-across-the-enterprise/element.ts";
import { e6_1_2 } from "./6.1-develop-customer-service-strategy/6.1.2-define-customer-service-experience/element.ts";
import { e6_1_3 } from "./6.1-develop-customer-service-strategy/6.1.3-define-and-manage-customer-service-channel-strategy/element.ts";
import { e6_1_4 } from "./6.1-develop-customer-service-strategy/6.1.4-define-customer-service-policies-and-procedures/element.ts";
import { e6_1_5 } from "./6.1-develop-customer-service-strategy/6.1.5-establish-target-service-level-for-each-customer-segment/element.ts";
import { e6_1_6 } from "./6.1-develop-customer-service-strategy/6.1.6-identify-and-define-customer-service-strategy-integrations/element.ts";
import { e6_2 } from "./6.2-plan-and-manage-customer-service-contacts/element.ts";
import { e6_2_1 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.1-plan-and-manage-customer-service-work-force/element.ts";
import { e6_2_1_1 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.1-plan-and-manage-customer-service-work-force/6.2.1.1-forecast-volume-of-customer-service-contacts/element.ts";
import { e6_2_1_2 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.1-plan-and-manage-customer-service-work-force/6.2.1.2-schedule-customer-service-workforce/element.ts";
import { e6_2_1_3 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.1-plan-and-manage-customer-service-work-force/6.2.1.3-track-work-force-utilization/element.ts";
import { e6_2_1_4 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.1-plan-and-manage-customer-service-work-force/6.2.1.4-monitor-and-evaluate-quality-of-customer-interactions-with-customer-service-representatives/element.ts";
import { e6_2_2 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/element.ts";
import { e6_2_2_1 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/6.2.2.1-receive-customer-problems-requests-and-inquiries/element.ts";
import { e6_2_2_2 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/6.2.2.2-analyze-problems-requests-and-inquiries/element.ts";
import { e6_2_2_3 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/6.2.2.3-resolve-customer-problems-requests-and-inquiries/element.ts";
import { e6_2_2_4 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/6.2.2.4-respond-to-customer-problems-requests-and-inquiries/element.ts";
import { e6_2_2_5 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/6.2.2.5-identify-and-capture-upsell-cross-sell-opportunities/element.ts";
import { e6_2_2_6 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/6.2.2.6-deliver-opportunity-to-sales-team/element.ts";
import { e6_2_3 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.3-manage-customer-complaints/element.ts";
import { e6_2_3_1 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.3-manage-customer-complaints/6.2.3.1-receive-customer-complaints/element.ts";
import { e6_2_3_2 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.3-manage-customer-complaints/6.2.3.2-route-customer-complaints/element.ts";
import { e6_2_3_3 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.3-manage-customer-complaints/6.2.3.3-resolve-customer-complaints/element.ts";
import { e6_2_3_4 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.3-manage-customer-complaints/6.2.3.4-respond-to-customer-complaints/element.ts";
import { e6_2_3_5 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.3-manage-customer-complaints/6.2.3.5-analyze-customer-complaints-and-response-redressal/element.ts";
import { e6_2_4 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.4-process-returns/element.ts";
import { e6_2_4_1 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.4-process-returns/6.2.4.1-authorize-return/element.ts";
import { e6_2_4_2 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.4-process-returns/6.2.4.2-process-return-and-record-reason/element.ts";
import { e6_2_5 } from "./6.2-plan-and-manage-customer-service-contacts/6.2.5-report-incidents-and-risks-to-regulatory-bodies/element.ts";
import { e6_3 } from "./6.3-service-products-after-sales/element.ts";
import { e6_3_1 } from "./6.3-service-products-after-sales/6.3.1-register-products/element.ts";
import { e6_3_2 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/element.ts";
import { e6_3_2_1 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.1-receive-warranty-claim/element.ts";
import { e6_3_2_2 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.2-validate-warranty-claim/element.ts";
import { e6_3_2_3 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.3-investigate-warranty-issues/element.ts";
import { e6_3_2_3_1 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.3-investigate-warranty-issues/6.3.2.3.1-define-issue/element.ts";
import { e6_3_2_3_2 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.3-investigate-warranty-issues/6.3.2.3.2-schedule-field-service/element.ts";
import { e6_3_2_3_3 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.3-investigate-warranty-issues/6.3.2.3.3-request-and-receive-defective-part/element.ts";
import { e6_3_2_3_4 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.3-investigate-warranty-issues/6.3.2.3.4-investigate-issue-perform-root-cause-analysis/element.ts";
import { e6_3_2_3_5 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.3-investigate-warranty-issues/6.3.2.3.5-receive-investigation-result-recommendation-for-corrective-action/element.ts";
import { e6_3_2_4 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.4-determine-responsible-party/element.ts";
import { e6_3_2_5 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.5-manage-pre-authorizations/element.ts";
import { e6_3_2_6 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.6-approve-or-reject-warranty-claim/element.ts";
import { e6_3_2_7 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.7-notify-originator-of-approve-reject-decision/element.ts";
import { e6_3_2_8 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.8-authorize-payment/element.ts";
import { e6_3_2_9 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.9-close-claim/element.ts";
import { e6_3_2_10 } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.10-reconcile-warranty-transaction-disposition/element.ts";
import { e6_3_3 } from "./6.3-service-products-after-sales/6.3.3-manage-supplier-recovery/element.ts";
import { e6_3_3_1 } from "./6.3-service-products-after-sales/6.3.3-manage-supplier-recovery/6.3.3.1-create-supplier-recovery-claims/element.ts";
import { e6_3_3_2 } from "./6.3-service-products-after-sales/6.3.3-manage-supplier-recovery/6.3.3.2-negotiate-recoveries-with-suppliers/element.ts";
import { e6_3_4 } from "./6.3-service-products-after-sales/6.3.4-service-products/element.ts";
import { e6_3_4_1 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.1-confirm-specific-service-requirements-for-individual-customer/element.ts";
import { e6_3_4_1_1 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.1-confirm-specific-service-requirements-for-individual-customer/6.3.4.1.1-process-customer-request/element.ts";
import { e6_3_4_1_2 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.1-confirm-specific-service-requirements-for-individual-customer/6.3.4.1.2-create-customer-profile/element.ts";
import { e6_3_4_1_3 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.1-confirm-specific-service-requirements-for-individual-customer/6.3.4.1.3-generate-service-order/element.ts";
import { e6_3_4_2 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.2-identify-and-schedule-resources-to-meet-service-requirements/element.ts";
import { e6_3_4_2_1 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.2-identify-and-schedule-resources-to-meet-service-requirements/6.3.4.2.1-create-resourcing-plan-and-schedule/element.ts";
import { e6_3_4_2_2 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.2-identify-and-schedule-resources-to-meet-service-requirements/6.3.4.2.2-create-service-order-fulfillment-schedule/element.ts";
import { e6_3_4_3 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.3-provide-service-to-specific-customers/element.ts";
import { e6_3_4_3_1 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.3-provide-service-to-specific-customers/6.3.4.3.1-organize-daily-service-order-fulfillment-schedule/element.ts";
import { e6_3_4_3_2 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.3-provide-service-to-specific-customers/6.3.4.3.2-execute-product-repair/element.ts";
import { e6_3_4_3_3 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.3-provide-service-to-specific-customers/6.3.4.3.3-manage-service-order-fulfillment/element.ts";
import { e6_3_4_4 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.4-ensure-quality-of-service/element.ts";
import { e6_3_4_4_1 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.4-ensure-quality-of-service/6.3.4.4.1-identify-completed-service-orders-for-feedback/element.ts";
import { e6_3_4_4_2 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.4-ensure-quality-of-service/6.3.4.4.2-identify-incomplete-service-orders-and-service-failures/element.ts";
import { e6_3_4_4_3 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.4-ensure-quality-of-service/6.3.4.4.3-solicit-customer-feedback-on-services-delivered/element.ts";
import { e6_3_4_4_4 } from "./6.3-service-products-after-sales/6.3.4-service-products/6.3.4.4-ensure-quality-of-service/6.3.4.4.4-process-customer-feedback-on-services-delivered/element.ts";
import { e6_4 } from "./6.4-manage-product-recalls-and-regulatory-audits/element.ts";
import { e6_4_1 } from "./6.4-manage-product-recalls-and-regulatory-audits/6.4.1-initiate-recall/element.ts";
import { e6_4_2 } from "./6.4-manage-product-recalls-and-regulatory-audits/6.4.2-assess-the-likelihood-and-consequences-of-occurrence-of-any-hazards/element.ts";
import { e6_4_3 } from "./6.4-manage-product-recalls-and-regulatory-audits/6.4.3-manage-recall-related-communications/element.ts";
import { e6_4_4 } from "./6.4-manage-product-recalls-and-regulatory-audits/6.4.4-submit-regulatory-reports/element.ts";
import { e6_4_5 } from "./6.4-manage-product-recalls-and-regulatory-audits/6.4.5-monitor-and-audit-recall-effectiveness/element.ts";
import { e6_4_6 } from "./6.4-manage-product-recalls-and-regulatory-audits/6.4.6-manage-recall-termination/element.ts";
import { e6_5 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/element.ts";
import { e6_5_1 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.1-measure-customer-satisfaction-with-customer-problems-requests-and-inquiries-handling/element.ts";
import { e6_5_1_1 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.1-measure-customer-satisfaction-with-customer-problems-requests-and-inquiries-handling/6.5.1.1-solicit-customer-feedback-on-customer-service-experience/element.ts";
import { e6_5_1_2 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.1-measure-customer-satisfaction-with-customer-problems-requests-and-inquiries-handling/6.5.1.2-analyze-customer-service-data-and-identify-improvement-opportunities/element.ts";
import { e6_5_1_3 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.1-measure-customer-satisfaction-with-customer-problems-requests-and-inquiries-handling/6.5.1.3-provide-customer-feedback-to-product-management-on-customer-service-experience/element.ts";
import { e6_5_2 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.2-measure-customer-satisfaction-with-customer-complaint-handling-and-resolution/element.ts";
import { e6_5_2_1 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.2-measure-customer-satisfaction-with-customer-complaint-handling-and-resolution/6.5.2.1-solicit-customer-feedback-on-complaint-handling-and-resolution/element.ts";
import { e6_5_2_2 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.2-measure-customer-satisfaction-with-customer-complaint-handling-and-resolution/6.5.2.2-analyze-customer-complaint-data-and-identify-improvement-opportunities/element.ts";
import { e6_5_2_3 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.2-measure-customer-satisfaction-with-customer-complaint-handling-and-resolution/6.5.2.3-identify-common-customer-complaints/element.ts";
import { e6_5_3 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.3-measure-customer-satisfaction-with-products-and-services/element.ts";
import { e6_5_3_1 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.3-measure-customer-satisfaction-with-products-and-services/6.5.3.1-gather-and-solicit-post-sale-customer-feedback-on-products-and-services/element.ts";
import { e6_5_3_2 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.3-measure-customer-satisfaction-with-products-and-services/6.5.3.2-solicit-post-sale-customer-feedback-on-ad-effectiveness/element.ts";
import { e6_5_3_3 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.3-measure-customer-satisfaction-with-products-and-services/6.5.3.3-solicit-customer-feedback-on-cross-channel-experience/element.ts";
import { e6_5_3_4 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.3-measure-customer-satisfaction-with-products-and-services/6.5.3.4-analyze-product-and-service-satisfaction-data-and-identify-improvement-opportunities/element.ts";
import { e6_5_3_5 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.3-measure-customer-satisfaction-with-products-and-services/6.5.3.5-provide-feedback-and-insights-to-appropriate-teams-product-design-development-marketing-manufacturing/element.ts";
import { e6_5_4 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.4-evaluate-and-manage-warranty-performance/element.ts";
import { e6_5_4_1 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.4-evaluate-and-manage-warranty-performance/6.5.4.1-measure-customer-satisfaction-with-warranty-handling-and-resolution/element.ts";
import { e6_5_4_2 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.4-evaluate-and-manage-warranty-performance/6.5.4.2-monitor-and-report-on-warranty-management-metrics/element.ts";
import { e6_5_4_3 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.4-evaluate-and-manage-warranty-performance/6.5.4.3-identify-improvement-opportunities/element.ts";
import { e6_5_4_4 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.4-evaluate-and-manage-warranty-performance/6.5.4.4-identify-opportunities-to-eliminate-warranty-waste/element.ts";
import { e6_5_4_5 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.4-evaluate-and-manage-warranty-performance/6.5.4.5-investigate-fraudulent-claims/element.ts";
import { e6_5_5 } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.5-evaluate-recall-performance/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e6,
  e6_1,
  e6_1_1,
  e6_1_2,
  e6_1_3,
  e6_1_4,
  e6_1_5,
  e6_1_6,
  e6_2,
  e6_2_1,
  e6_2_1_1,
  e6_2_1_2,
  e6_2_1_3,
  e6_2_1_4,
  e6_2_2,
  e6_2_2_1,
  e6_2_2_2,
  e6_2_2_3,
  e6_2_2_4,
  e6_2_2_5,
  e6_2_2_6,
  e6_2_3,
  e6_2_3_1,
  e6_2_3_2,
  e6_2_3_3,
  e6_2_3_4,
  e6_2_3_5,
  e6_2_4,
  e6_2_4_1,
  e6_2_4_2,
  e6_2_5,
  e6_3,
  e6_3_1,
  e6_3_2,
  e6_3_2_1,
  e6_3_2_2,
  e6_3_2_3,
  e6_3_2_3_1,
  e6_3_2_3_2,
  e6_3_2_3_3,
  e6_3_2_3_4,
  e6_3_2_3_5,
  e6_3_2_4,
  e6_3_2_5,
  e6_3_2_6,
  e6_3_2_7,
  e6_3_2_8,
  e6_3_2_9,
  e6_3_2_10,
  e6_3_3,
  e6_3_3_1,
  e6_3_3_2,
  e6_3_4,
  e6_3_4_1,
  e6_3_4_1_1,
  e6_3_4_1_2,
  e6_3_4_1_3,
  e6_3_4_2,
  e6_3_4_2_1,
  e6_3_4_2_2,
  e6_3_4_3,
  e6_3_4_3_1,
  e6_3_4_3_2,
  e6_3_4_3_3,
  e6_3_4_4,
  e6_3_4_4_1,
  e6_3_4_4_2,
  e6_3_4_4_3,
  e6_3_4_4_4,
  e6_4,
  e6_4_1,
  e6_4_2,
  e6_4_3,
  e6_4_4,
  e6_4_5,
  e6_4_6,
  e6_5,
  e6_5_1,
  e6_5_1_1,
  e6_5_1_2,
  e6_5_1_3,
  e6_5_2,
  e6_5_2_1,
  e6_5_2_2,
  e6_5_2_3,
  e6_5_3,
  e6_5_3_1,
  e6_5_3_2,
  e6_5_3_3,
  e6_5_3_4,
  e6_5_3_5,
  e6_5_4,
  e6_5_4_1,
  e6_5_4_2,
  e6_5_4_3,
  e6_5_4_4,
  e6_5_4_5,
  e6_5_5,
];
