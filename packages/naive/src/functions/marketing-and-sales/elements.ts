// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e3 } from "./element.ts";
import { e3_1 } from "./3.1-understand-markets-customers-and-capabilities/element.ts";
import { e3_1_1 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/element.ts";
import { e3_1_1_1 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.1-conduct-customer-and-market-research/element.ts";
import { e3_1_1_1_1 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.1-conduct-customer-and-market-research/3.1.1.1.1-understand-consumer-needs-and-historical-behaviors/element.ts";
import { e3_1_1_1_2 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.1-conduct-customer-and-market-research/3.1.1.1.2-predict-customer-purchasing-behavior/element.ts";
import { e3_1_1_2 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.2-identify-market-segments/element.ts";
import { e3_1_1_2_1 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.2-identify-market-segments/3.1.1.2.1-determine-market-share-gain-loss/element.ts";
import { e3_1_1_3 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.3-analyze-market-and-industry-trends/element.ts";
import { e3_1_1_4 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.4-analyze-competing-organizations-competitive-substitute-products-services/element.ts";
import { e3_1_1_5 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.5-evaluate-existing-products-services/element.ts";
import { e3_1_1_6 } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.6-assess-internal-and-external-business-environment/element.ts";
import { e3_1_2 } from "./3.1-understand-markets-customers-and-capabilities/3.1.2-evaluate-and-prioritize-market-opportunities/element.ts";
import { e3_1_2_1 } from "./3.1-understand-markets-customers-and-capabilities/3.1.2-evaluate-and-prioritize-market-opportunities/3.1.2.1-quantify-market-opportunities/element.ts";
import { e3_1_2_2 } from "./3.1-understand-markets-customers-and-capabilities/3.1.2-evaluate-and-prioritize-market-opportunities/3.1.2.2-determine-target-segments/element.ts";
import { e3_1_2_2_1 } from "./3.1-understand-markets-customers-and-capabilities/3.1.2-evaluate-and-prioritize-market-opportunities/3.1.2.2-determine-target-segments/3.1.2.2.1-identify-under-served-and-saturated-market-segments/element.ts";
import { e3_1_2_3 } from "./3.1-understand-markets-customers-and-capabilities/3.1.2-evaluate-and-prioritize-market-opportunities/3.1.2.3-prioritize-opportunities-consistent-with-capabilities-and-overall-business-strategy/element.ts";
import { e3_1_2_4 } from "./3.1-understand-markets-customers-and-capabilities/3.1.2-evaluate-and-prioritize-market-opportunities/3.1.2.4-validate-opportunities/element.ts";
import { e3_1_2_4_1 } from "./3.1-understand-markets-customers-and-capabilities/3.1.2-evaluate-and-prioritize-market-opportunities/3.1.2.4-validate-opportunities/3.1.2.4.1-test-with-customers-consumers/element.ts";
import { e3_1_2_4_2 } from "./3.1-understand-markets-customers-and-capabilities/3.1.2-evaluate-and-prioritize-market-opportunities/3.1.2.4-validate-opportunities/3.1.2.4.2-confirm-internal-capabilities/element.ts";
import { e3_2 } from "./3.2-develop-marketing-strategy/element.ts";
import { e3_2_1 } from "./3.2-develop-marketing-strategy/3.2.1-define-offering-and-customer-value-proposition/element.ts";
import { e3_2_1_1 } from "./3.2-develop-marketing-strategy/3.2.1-define-offering-and-customer-value-proposition/3.2.1.1-define-offering-and-positioning/element.ts";
import { e3_2_1_2 } from "./3.2-develop-marketing-strategy/3.2.1-define-offering-and-customer-value-proposition/3.2.1.2-develop-value-proposition-including-brand-positioning-for-target-segments/element.ts";
import { e3_2_1_3 } from "./3.2-develop-marketing-strategy/3.2.1-define-offering-and-customer-value-proposition/3.2.1.3-validate-value-proposition-with-target-segments/element.ts";
import { e3_2_2 } from "./3.2-develop-marketing-strategy/3.2.2-develop-and-manage-brands/element.ts";
import { e3_2_2_1 } from "./3.2-develop-marketing-strategy/3.2.2-develop-and-manage-brands/3.2.2.1-conduct-brand-level-social-sentiment-analysis/element.ts";
import { e3_2_2_2 } from "./3.2-develop-marketing-strategy/3.2.2-develop-and-manage-brands/3.2.2.2-develop-marketing-strategy-for-new-and-existing-brands/element.ts";
import { e3_2_2_3 } from "./3.2-develop-marketing-strategy/3.2.2-develop-and-manage-brands/3.2.2.3-define-brand-equity-position/element.ts";
import { e3_2_2_4 } from "./3.2-develop-marketing-strategy/3.2.2-develop-and-manage-brands/3.2.2.4-assess-brand-performance-management/element.ts";
import { e3_2_3 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/element.ts";
import { e3_2_3_1 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.1-conduct-pricing-analysis/element.ts";
import { e3_2_3_2 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.2-establish-guidelines-for-applying-pricing-and-discounting-of-products-services/element.ts";
import { e3_2_3_3 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.3-establish-pricing-targets/element.ts";
import { e3_2_3_4 } from "./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/3.2.3.4-approve-pricing-strategies-policies-and-targets/element.ts";
import { e3_2_4 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/element.ts";
import { e3_2_4_1 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.1-determine-channels-to-be-supported/element.ts";
import { e3_2_4_2 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.2-establish-channel-objectives/element.ts";
import { e3_2_4_3 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.3-determine-channel-role-and-fit-with-target-segments/element.ts";
import { e3_2_4_4 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.4-select-channels-for-target-segments/element.ts";
import { e3_2_4_5 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.5-identify-required-channel-capabilities/element.ts";
import { e3_2_4_6 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.6-evaluate-channel-attributes-and-potential-partners/element.ts";
import { e3_2_4_7 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.7-orchestrate-seamless-customer-experience-across-supported-channels/element.ts";
import { e3_2_4_7_1 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.7-orchestrate-seamless-customer-experience-across-supported-channels/3.2.4.7.1-define-omni-channel-strategy/element.ts";
import { e3_2_4_7_2 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.7-orchestrate-seamless-customer-experience-across-supported-channels/3.2.4.7.2-define-omni-channel-requirements/element.ts";
import { e3_2_4_7_3 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.7-orchestrate-seamless-customer-experience-across-supported-channels/3.2.4.7.3-develop-omni-channel-policies-and-procedures/element.ts";
import { e3_2_4_8 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.8-develop-and-manage-execution-roadmap/element.ts";
import { e3_2_4_9 } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.9-define-and-manage-channel-store-format-strategy/element.ts";
import { e3_2_5 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/element.ts";
import { e3_2_5_1 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/3.2.5.1-establish-channel-specific-measures-and-targets/element.ts";
import { e3_2_5_2 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/3.2.5.2-monitor-and-report-performance/element.ts";
import { e3_2_5_3 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/3.2.5.3-monitor-and-report-events-influencing-factors/element.ts";
import { e3_2_5_4 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/3.2.5.4-analyze-channel-performance/element.ts";
import { e3_2_5_5 } from "./3.2-develop-marketing-strategy/3.2.5-analyze-and-manage-channel-performance/3.2.5.5-develop-plan-for-channel-improvements/element.ts";
import { e3_2_6 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/element.ts";
import { e3_2_6_1 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.1-develop-customer-communication-calendar/element.ts";
import { e3_2_6_2 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.2-define-public-relations-pr-strategy/element.ts";
import { e3_2_6_3 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.3-define-direct-marketing-strategy/element.ts";
import { e3_2_6_4 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.4-define-internal-marketing-communication-strategy/element.ts";
import { e3_2_6_5 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.5-identify-new-media-for-marketing-communication/element.ts";
import { e3_2_6_6 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.6-define-new-media-communication-strategy/element.ts";
import { e3_2_6_7 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.7-define-point-of-sale-pos-communication-strategy/element.ts";
import { e3_2_6_8 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.8-define-communication-guidelines-and-mechanisms/element.ts";
import { e3_2_7 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/element.ts";
import { e3_2_7_1 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/3.2.7.1-define-customer-loyalty-program/element.ts";
import { e3_2_7_2 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/3.2.7.2-acquire-members-to-customer-loyalty-program/element.ts";
import { e3_2_7_3 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/3.2.7.3-build-engagement-and-relationship-with-members/element.ts";
import { e3_2_7_4 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/3.2.7.4-monitor-customer-loyalty-program-benefits-to-the-enterprise-and-the-customer/element.ts";
import { e3_2_7_5 } from "./3.2-develop-marketing-strategy/3.2.7-design-and-manage-customer-loyalty-program/3.2.7.5-optimize-loyalty-program-value-to-both-the-enterprise-and-the-customer/element.ts";
import { e3_3 } from "./3.3-develop-and-manage-marketing-plans/element.ts";
import { e3_3_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.1-establish-goals-objectives-and-measures-for-products-services-by-channel-segment/element.ts";
import { e3_3_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.2-establish-marketing-budgets/element.ts";
import { e3_3_2_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.2-establish-marketing-budgets/3.3.2.1-confirm-marketing-alignment-to-business-strategy/element.ts";
import { e3_3_2_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.2-establish-marketing-budgets/3.3.2.2-determine-costs-of-marketing/element.ts";
import { e3_3_2_3 } from "./3.3-develop-and-manage-marketing-plans/3.3.2-establish-marketing-budgets/3.3.2.3-create-marketing-budget/element.ts";
import { e3_3_2_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.2-establish-marketing-budgets/3.3.2.4-determine-projected-roi-for-marketing-investment/element.ts";
import { e3_3_3 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/element.ts";
import { e3_3_3_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.1-understand-resource-requirements-for-each-product-service-and-delivery-channel-method/element.ts";
import { e3_3_3_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.2-determine-corporate-incentives/element.ts";
import { e3_3_3_3 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.3-determine-pricing-based-on-volume-unit-forecast/element.ts";
import { e3_3_3_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.4-execute-pricing-plan/element.ts";
import { e3_3_3_5 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.5-evaluate-pricing-performance/element.ts";
import { e3_3_3_6 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.6-refine-pricing-as-needed/element.ts";
import { e3_3_3_7 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.7-implement-promotional-pricing-programs/element.ts";
import { e3_3_3_8 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.8-implement-other-retail-pricing-programs/element.ts";
import { e3_3_3_9 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.9-communicate-and-implement-price-changes/element.ts";
import { e3_3_3_10 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.10-achieve-regulatory-approval-for-pricing/element.ts";
import { e3_3_3_11 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.11-conduct-competitive-pricing-review-online-offline-etc/element.ts";
import { e3_3_3_12 } from "./3.3-develop-and-manage-marketing-plans/3.3.3-develop-and-manage-pricing/3.3.3.12-determine-customer-segment-specific-pricing/element.ts";
import { e3_3_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.4-develop-and-manage-promotional-activities/element.ts";
import { e3_3_4_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.4-develop-and-manage-promotional-activities/3.3.4.1-define-promotional-concepts-and-objectives/element.ts";
import { e3_3_4_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.4-develop-and-manage-promotional-activities/3.3.4.2-develop-marketing-messages/element.ts";
import { e3_3_4_3 } from "./3.3-develop-and-manage-marketing-plans/3.3.4-develop-and-manage-promotional-activities/3.3.4.3-define-target-audience/element.ts";
import { e3_3_4_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.4-develop-and-manage-promotional-activities/3.3.4.4-plan-and-test-promotional-activities/element.ts";
import { e3_3_4_5 } from "./3.3-develop-and-manage-marketing-plans/3.3.4-develop-and-manage-promotional-activities/3.3.4.5-execute-promotional-activities/element.ts";
import { e3_3_4_6 } from "./3.3-develop-and-manage-marketing-plans/3.3.4-develop-and-manage-promotional-activities/3.3.4.6-evaluate-promotional-performance-metrics/element.ts";
import { e3_3_4_7 } from "./3.3-develop-and-manage-marketing-plans/3.3.4-develop-and-manage-promotional-activities/3.3.4.7-refine-promotional-performance-metrics/element.ts";
import { e3_3_4_8 } from "./3.3-develop-and-manage-marketing-plans/3.3.4-develop-and-manage-promotional-activities/3.3.4.8-incorporate-learning-into-future-planned-consumer-promotions/element.ts";
import { e3_3_5 } from "./3.3-develop-and-manage-marketing-plans/3.3.5-track-customer-management-measures/element.ts";
import { e3_3_5_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.5-track-customer-management-measures/3.3.5.1-determine-customer-lifetime-value/element.ts";
import { e3_3_5_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.5-track-customer-management-measures/3.3.5.2-analyze-customer-revenue-trend/element.ts";
import { e3_3_5_3 } from "./3.3-develop-and-manage-marketing-plans/3.3.5-track-customer-management-measures/3.3.5.3-analyze-customer-attrition-and-retention-rates/element.ts";
import { e3_3_5_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.5-track-customer-management-measures/3.3.5.4-analyze-customer-metrics/element.ts";
import { e3_3_5_5 } from "./3.3-develop-and-manage-marketing-plans/3.3.5-track-customer-management-measures/3.3.5.5-revise-customer-strategies-objectives-and-plans-based-on-metrics/element.ts";
import { e3_3_6 } from "./3.3-develop-and-manage-marketing-plans/3.3.6-analyze-and-respond-to-customer-insight/element.ts";
import { e3_3_6_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.6-analyze-and-respond-to-customer-insight/3.3.6.1-monitor-and-respond-to-social-media-activity/element.ts";
import { e3_3_6_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.6-analyze-and-respond-to-customer-insight/3.3.6.2-analyze-customer-website-activity/element.ts";
import { e3_3_6_3 } from "./3.3-develop-and-manage-marketing-plans/3.3.6-analyze-and-respond-to-customer-insight/3.3.6.3-analyze-customer-purchase-patterns/element.ts";
import { e3_3_6_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.6-analyze-and-respond-to-customer-insight/3.3.6.4-develop-business-rules-to-provide-personalized-offers/element.ts";
import { e3_3_6_5 } from "./3.3-develop-and-manage-marketing-plans/3.3.6-analyze-and-respond-to-customer-insight/3.3.6.5-monitor-effectiveness-of-personalized-offers-and-adjust-offers-accordingly/element.ts";
import { e3_3_7 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/element.ts";
import { e3_3_7_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.1-plan-packaging-strategy/element.ts";
import { e3_3_7_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.2-test-packaging-options/element.ts";
import { e3_3_7_3 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.3-execute-packaging-strategy/element.ts";
import { e3_3_7_4 } from "./3.3-develop-and-manage-marketing-plans/3.3.7-develop-and-manage-packaging-strategy/3.3.7.4-refine-packaging/element.ts";
import { e3_3_8 } from "./3.3-develop-and-manage-marketing-plans/3.3.8-develop-go-to-market-strategy/element.ts";
import { e3_3_9 } from "./3.3-develop-and-manage-marketing-plans/3.3.9-manage-product-marketing-material/element.ts";
import { e3_3_9_1 } from "./3.3-develop-and-manage-marketing-plans/3.3.9-manage-product-marketing-material/3.3.9.1-manage-product-images/element.ts";
import { e3_3_9_2 } from "./3.3-develop-and-manage-marketing-plans/3.3.9-manage-product-marketing-material/3.3.9.2-manage-product-copy/element.ts";
import { e3_4 } from "./3.4-develop-sales-strategy/element.ts";
import { e3_4_1 } from "./3.4-develop-sales-strategy/3.4.1-develop-sales-forecast/element.ts";
import { e3_4_1_1 } from "./3.4-develop-sales-strategy/3.4.1-develop-sales-forecast/3.4.1.1-gather-current-and-historic-order-information/element.ts";
import { e3_4_1_2 } from "./3.4-develop-sales-strategy/3.4.1-develop-sales-forecast/3.4.1.2-analyze-sales-trends-and-patterns/element.ts";
import { e3_4_1_3 } from "./3.4-develop-sales-strategy/3.4.1-develop-sales-forecast/3.4.1.3-generate-sales-forecast/element.ts";
import { e3_4_1_4 } from "./3.4-develop-sales-strategy/3.4.1-develop-sales-forecast/3.4.1.4-analyze-historical-and-planned-promotions-and-events/element.ts";
import { e3_4_2 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/element.ts";
import { e3_4_2_1 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.1-identify-alliance-opportunities/element.ts";
import { e3_4_2_2 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.2-design-alliance-programs-and-methods-for-selecting-and-managing-relationships/element.ts";
import { e3_4_2_3 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.3-select-alliances/element.ts";
import { e3_4_2_4 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.4-develop-customer-trade-strategy-and-customer-objectives-targets/element.ts";
import { e3_4_2_5 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.5-define-trade-programs-and-funding-options/element.ts";
import { e3_4_2_6 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.6-conduct-planning-activities-for-major-trade-customers/element.ts";
import { e3_4_2_7 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.7-develop-partner-and-alliance-management-strategies/element.ts";
import { e3_4_2_8 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.8-establish-partner-and-alliance-management-goals/element.ts";
import { e3_4_2_9 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.9-establish-partner-and-alliance-agreements/element.ts";
import { e3_4_2_10 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.10-develop-promotional-and-category-management-calendars-trade-marketing-calendars/element.ts";
import { e3_4_2_11 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.11-create-strategic-and-tactical-sales-plans-by-customer/element.ts";
import { e3_4_2_12 } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.12-communicate-planning-information-to-customer-teams/element.ts";
import { e3_4_3 } from "./3.4-develop-sales-strategy/3.4.3-establish-overall-sales-budgets/element.ts";
import { e3_4_3_1 } from "./3.4-develop-sales-strategy/3.4.3-establish-overall-sales-budgets/3.4.3.1-calculate-product-market-share/element.ts";
import { e3_4_3_2 } from "./3.4-develop-sales-strategy/3.4.3-establish-overall-sales-budgets/3.4.3.2-calculate-product-revenue/element.ts";
import { e3_4_3_3 } from "./3.4-develop-sales-strategy/3.4.3-establish-overall-sales-budgets/3.4.3.3-determine-variable-costs/element.ts";
import { e3_4_3_4 } from "./3.4-develop-sales-strategy/3.4.3-establish-overall-sales-budgets/3.4.3.4-determine-overhead-and-fixed-costs/element.ts";
import { e3_4_3_5 } from "./3.4-develop-sales-strategy/3.4.3-establish-overall-sales-budgets/3.4.3.5-calculate-net-profit/element.ts";
import { e3_4_3_6 } from "./3.4-develop-sales-strategy/3.4.3-establish-overall-sales-budgets/3.4.3.6-create-budget/element.ts";
import { e3_4_4 } from "./3.4-develop-sales-strategy/3.4.4-establish-sales-goals-and-measures/element.ts";
import { e3_4_5 } from "./3.4-develop-sales-strategy/3.4.5-establish-customer-management-measures/element.ts";
import { e3_5 } from "./3.5-develop-and-manage-sales-plans/element.ts";
import { e3_5_1 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/element.ts";
import { e3_5_1_1 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.1-identify-potential-customers/element.ts";
import { e3_5_1_2 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.2-identify-receive-leads-opportunities/element.ts";
import { e3_5_1_3 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.3-validate-and-qualify-leads-opportunities/element.ts";
import { e3_5_1_4 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.4-match-opportunities-to-business-strategy/element.ts";
import { e3_5_1_5 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.5-develop-opportunity-win-plans/element.ts";
import { e3_5_1_6 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.6-manage-opportunity-pipeline/element.ts";
import { e3_5_1_7 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.7-determine-sales-resource-allocation/element.ts";
import { e3_5_1_8 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.8-manage-customer-sales-calls/element.ts";
import { e3_5_1_8_1 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.8-manage-customer-sales-calls/3.5.1.8.1-perform-sales-calls/element.ts";
import { e3_5_1_8_2 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.8-manage-customer-sales-calls/3.5.1.8.2-perform-pre-sales-activities/element.ts";
import { e3_5_1_8_3 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.8-manage-customer-sales-calls/3.5.1.8.3-manage-customer-meetings-workshops/element.ts";
import { e3_5_1_8_4 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.8-manage-customer-sales-calls/3.5.1.8.4-close-the-sale/element.ts";
import { e3_5_1_8_5 } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.8-manage-customer-sales-calls/3.5.1.8.5-record-outcome-of-sales-process/element.ts";
import { e3_5_2 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/element.ts";
import { e3_5_2_1 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.1-select-key-customers-accounts/element.ts";
import { e3_5_2_2 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.2-develop-sales-key-account-plan/element.ts";
import { e3_5_2_3 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.3-manage-sales-key-account-plan/element.ts";
import { e3_5_2_4 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.4-manage-customer-relationships/element.ts";
import { e3_5_2_5 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.5-manage-customer-master-data/element.ts";
import { e3_5_2_5_1 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.5-manage-customer-master-data/3.5.2.5.1-collect-and-merge-internal-and-third-party-customer-information/element.ts";
import { e3_5_2_5_2 } from "./3.5-develop-and-manage-sales-plans/3.5.2-manage-customers-and-accounts/3.5.2.5-manage-customer-master-data/3.5.2.5.2-de-duplicate-customer-data/element.ts";
import { e3_5_3 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/element.ts";
import { e3_5_3_1 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.1-receive-request-for-proposal-rfp-request-for-quote-rfq/element.ts";
import { e3_5_3_2 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.2-refine-customer-requirements/element.ts";
import { e3_5_3_3 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.3-review-rfp-rfq-request/element.ts";
import { e3_5_3_4 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.4-perform-competitive-analysis/element.ts";
import { e3_5_3_5 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.5-validate-with-strategy-business-plans/element.ts";
import { e3_5_3_6 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.6-understand-customer-business-and-requirements/element.ts";
import { e3_5_3_7 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.7-develop-solution-and-delivery-approach/element.ts";
import { e3_5_3_8 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.8-identify-staffing-requirements/element.ts";
import { e3_5_3_9 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.9-develop-pricing-and-scheduling-estimates/element.ts";
import { e3_5_3_10 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.10-conduct-profitability-analysis/element.ts";
import { e3_5_3_11 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.11-manage-internal-reviews/element.ts";
import { e3_5_3_12 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.12-manage-internal-approvals/element.ts";
import { e3_5_3_13 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.13-submit-present-bid-proposal-quote-to-customer/element.ts";
import { e3_5_3_14 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.14-revise-bid-proposal-quote/element.ts";
import { e3_5_3_15 } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.15-manage-notification-outcome/element.ts";
import { e3_5_4 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/element.ts";
import { e3_5_4_1 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.1-accept-and-validate-sales-orders/element.ts";
import { e3_5_4_2 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.2-collect-and-maintain-account-information/element.ts";
import { e3_5_4_2_1 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.2-collect-and-maintain-account-information/3.5.4.2.1-administer-key-account-details/element.ts";
import { e3_5_4_2_2 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.2-collect-and-maintain-account-information/3.5.4.2.2-retrieve-full-customer-details/element.ts";
import { e3_5_4_2_3 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.2-collect-and-maintain-account-information/3.5.4.2.3-modify-involved-party-details/element.ts";
import { e3_5_4_2_4 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.2-collect-and-maintain-account-information/3.5.4.2.4-record-address-details/element.ts";
import { e3_5_4_2_5 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.2-collect-and-maintain-account-information/3.5.4.2.5-record-contact-details/element.ts";
import { e3_5_4_2_6 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.2-collect-and-maintain-account-information/3.5.4.2.6-record-key-customer-communication-profile-details/element.ts";
import { e3_5_4_2_7 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.2-collect-and-maintain-account-information/3.5.4.2.7-review-involved-party-information/element.ts";
import { e3_5_4_2_8 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.2-collect-and-maintain-account-information/3.5.4.2.8-terminate-involved-party-information/element.ts";
import { e3_5_4_3 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.3-determine-availability/element.ts";
import { e3_5_4_4 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.4-determine-fulfillment-process/element.ts";
import { e3_5_4_5 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.5-process-back-orders-and-updates/element.ts";
import { e3_5_4_6 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.6-handle-sales-order-inquiries-including-post-order-fulfillment-transactions/element.ts";
import { e3_5_4_7 } from "./3.5-develop-and-manage-sales-plans/3.5.4-manage-sales-orders/3.5.4.7-provide-product-tracking/element.ts";
import { e3_5_5 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/element.ts";
import { e3_5_5_1 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.1-provide-sales-and-product-service-training-to-sales-partners-alliances/element.ts";
import { e3_5_5_1_1 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.1-provide-sales-and-product-service-training-to-sales-partners-alliances/3.5.5.1.1-provide-certification-enablement-training/element.ts";
import { e3_5_5_1_2 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.1-provide-sales-and-product-service-training-to-sales-partners-alliances/3.5.5.1.2-manage-certifications-and-skills/element.ts";
import { e3_5_5_1_3 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.1-provide-sales-and-product-service-training-to-sales-partners-alliances/3.5.5.1.3-provide-support-to-partners-alliances/element.ts";
import { e3_5_5_2 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.2-provide-marketing-materials-to-sales-partners-alliances/element.ts";
import { e3_5_5_3 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.3-evaluate-partner-alliance-results/element.ts";
import { e3_5_5_4 } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.4-manage-sales-partner-alliance-master-data/element.ts";
import { e3_5_6 } from "./3.5-develop-and-manage-sales-plans/3.5.6-perform-sales-at-physical-outlets/element.ts";
import { e3_5_7 } from "./3.5-develop-and-manage-sales-plans/3.5.7-perform-field-sales/element.ts";
import { e3_5_8 } from "./3.5-develop-and-manage-sales-plans/3.5.8-perform-digital-sales/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e3,
  e3_1,
  e3_1_1,
  e3_1_1_1,
  e3_1_1_1_1,
  e3_1_1_1_2,
  e3_1_1_2,
  e3_1_1_2_1,
  e3_1_1_3,
  e3_1_1_4,
  e3_1_1_5,
  e3_1_1_6,
  e3_1_2,
  e3_1_2_1,
  e3_1_2_2,
  e3_1_2_2_1,
  e3_1_2_3,
  e3_1_2_4,
  e3_1_2_4_1,
  e3_1_2_4_2,
  e3_2,
  e3_2_1,
  e3_2_1_1,
  e3_2_1_2,
  e3_2_1_3,
  e3_2_2,
  e3_2_2_1,
  e3_2_2_2,
  e3_2_2_3,
  e3_2_2_4,
  e3_2_3,
  e3_2_3_1,
  e3_2_3_2,
  e3_2_3_3,
  e3_2_3_4,
  e3_2_4,
  e3_2_4_1,
  e3_2_4_2,
  e3_2_4_3,
  e3_2_4_4,
  e3_2_4_5,
  e3_2_4_6,
  e3_2_4_7,
  e3_2_4_7_1,
  e3_2_4_7_2,
  e3_2_4_7_3,
  e3_2_4_8,
  e3_2_4_9,
  e3_2_5,
  e3_2_5_1,
  e3_2_5_2,
  e3_2_5_3,
  e3_2_5_4,
  e3_2_5_5,
  e3_2_6,
  e3_2_6_1,
  e3_2_6_2,
  e3_2_6_3,
  e3_2_6_4,
  e3_2_6_5,
  e3_2_6_6,
  e3_2_6_7,
  e3_2_6_8,
  e3_2_7,
  e3_2_7_1,
  e3_2_7_2,
  e3_2_7_3,
  e3_2_7_4,
  e3_2_7_5,
  e3_3,
  e3_3_1,
  e3_3_2,
  e3_3_2_1,
  e3_3_2_2,
  e3_3_2_3,
  e3_3_2_4,
  e3_3_3,
  e3_3_3_1,
  e3_3_3_2,
  e3_3_3_3,
  e3_3_3_4,
  e3_3_3_5,
  e3_3_3_6,
  e3_3_3_7,
  e3_3_3_8,
  e3_3_3_9,
  e3_3_3_10,
  e3_3_3_11,
  e3_3_3_12,
  e3_3_4,
  e3_3_4_1,
  e3_3_4_2,
  e3_3_4_3,
  e3_3_4_4,
  e3_3_4_5,
  e3_3_4_6,
  e3_3_4_7,
  e3_3_4_8,
  e3_3_5,
  e3_3_5_1,
  e3_3_5_2,
  e3_3_5_3,
  e3_3_5_4,
  e3_3_5_5,
  e3_3_6,
  e3_3_6_1,
  e3_3_6_2,
  e3_3_6_3,
  e3_3_6_4,
  e3_3_6_5,
  e3_3_7,
  e3_3_7_1,
  e3_3_7_2,
  e3_3_7_3,
  e3_3_7_4,
  e3_3_8,
  e3_3_9,
  e3_3_9_1,
  e3_3_9_2,
  e3_4,
  e3_4_1,
  e3_4_1_1,
  e3_4_1_2,
  e3_4_1_3,
  e3_4_1_4,
  e3_4_2,
  e3_4_2_1,
  e3_4_2_2,
  e3_4_2_3,
  e3_4_2_4,
  e3_4_2_5,
  e3_4_2_6,
  e3_4_2_7,
  e3_4_2_8,
  e3_4_2_9,
  e3_4_2_10,
  e3_4_2_11,
  e3_4_2_12,
  e3_4_3,
  e3_4_3_1,
  e3_4_3_2,
  e3_4_3_3,
  e3_4_3_4,
  e3_4_3_5,
  e3_4_3_6,
  e3_4_4,
  e3_4_5,
  e3_5,
  e3_5_1,
  e3_5_1_1,
  e3_5_1_2,
  e3_5_1_3,
  e3_5_1_4,
  e3_5_1_5,
  e3_5_1_6,
  e3_5_1_7,
  e3_5_1_8,
  e3_5_1_8_1,
  e3_5_1_8_2,
  e3_5_1_8_3,
  e3_5_1_8_4,
  e3_5_1_8_5,
  e3_5_2,
  e3_5_2_1,
  e3_5_2_2,
  e3_5_2_3,
  e3_5_2_4,
  e3_5_2_5,
  e3_5_2_5_1,
  e3_5_2_5_2,
  e3_5_3,
  e3_5_3_1,
  e3_5_3_2,
  e3_5_3_3,
  e3_5_3_4,
  e3_5_3_5,
  e3_5_3_6,
  e3_5_3_7,
  e3_5_3_8,
  e3_5_3_9,
  e3_5_3_10,
  e3_5_3_11,
  e3_5_3_12,
  e3_5_3_13,
  e3_5_3_14,
  e3_5_3_15,
  e3_5_4,
  e3_5_4_1,
  e3_5_4_2,
  e3_5_4_2_1,
  e3_5_4_2_2,
  e3_5_4_2_3,
  e3_5_4_2_4,
  e3_5_4_2_5,
  e3_5_4_2_6,
  e3_5_4_2_7,
  e3_5_4_2_8,
  e3_5_4_3,
  e3_5_4_4,
  e3_5_4_5,
  e3_5_4_6,
  e3_5_4_7,
  e3_5_5,
  e3_5_5_1,
  e3_5_5_1_1,
  e3_5_5_1_2,
  e3_5_5_1_3,
  e3_5_5_2,
  e3_5_5_3,
  e3_5_5_4,
  e3_5_6,
  e3_5_7,
  e3_5_8,
];
