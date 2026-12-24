// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e4 } from "./element.ts";
import { e4_1 } from "./4.1-plan-for-and-align-supply-chain-resources/element.ts";
import { e4_1_1 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/element.ts";
import { e4_1_1_1 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.1-define-manufacturing-goals/element.ts";
import { e4_1_1_2 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.2-define-labor-and-materials-policies/element.ts";
import { e4_1_1_3 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.3-define-outsourcing-policies/element.ts";
import { e4_1_1_4 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.4-define-capital-expense-policies/element.ts";
import { e4_1_1_5 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.5-define-capacities/element.ts";
import { e4_1_1_6 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.6-define-production-network-and-supply-constraints/element.ts";
import { e4_1_1_7 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.7-define-production-process/element.ts";
import { e4_1_1_8 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.8-define-standard-operating-procedures/element.ts";
import { e4_1_1_9 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.9-define-production-workplace-layout-and-infrastructure/element.ts";
import { e4_1_2 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.2-manage-demand-for-products/element.ts";
import { e4_1_2_1 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.2-manage-demand-for-products/4.1.2.1-develop-baseline-demand-forecasts/element.ts";
import { e4_1_2_2 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.2-manage-demand-for-products/4.1.2.2-collaborate-demand-with-customers/element.ts";
import { e4_1_2_3 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.2-manage-demand-for-products/4.1.2.3-develop-demand-consensus-forecast/element.ts";
import { e4_1_2_4 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.2-manage-demand-for-products/4.1.2.4-determine-available-to-promise/element.ts";
import { e4_1_2_5 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.2-manage-demand-for-products/4.1.2.5-monitor-activity-against-demand-forecast-and-revise-forecast/element.ts";
import { e4_1_2_6 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.2-manage-demand-for-products/4.1.2.6-evaluate-and-revise-demand-forecasting-approach/element.ts";
import { e4_1_2_7 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.2-manage-demand-for-products/4.1.2.7-measure-demand-forecast-accuracy/element.ts";
import { e4_1_3 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.3-create-materials-plan/element.ts";
import { e4_1_3_1 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.3-create-materials-plan/4.1.3.1-create-unconstrained-plan/element.ts";
import { e4_1_3_2 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.3-create-materials-plan/4.1.3.2-collaborate-with-supplier-and-contract-manufacturers/element.ts";
import { e4_1_3_3 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.3-create-materials-plan/4.1.3.3-identify-critical-materials-and-supplier-capacity/element.ts";
import { e4_1_3_4 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.3-create-materials-plan/4.1.3.4-monitor-material-specifications/element.ts";
import { e4_1_3_5 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.3-create-materials-plan/4.1.3.5-generate-constrained-plan/element.ts";
import { e4_1_3_6 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.3-create-materials-plan/4.1.3.6-define-production-balance-and-control/element.ts";
import { e4_1_4 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.4-create-and-manage-master-production-schedule/element.ts";
import { e4_1_4_1 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.4-create-and-manage-master-production-schedule/4.1.4.1-model-production-network-to-enable-simulation-and-optimization/element.ts";
import { e4_1_4_2 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.4-create-and-manage-master-production-schedule/4.1.4.2-create-master-production-schedule/element.ts";
import { e4_1_4_3 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.4-create-and-manage-master-production-schedule/4.1.4.3-maintain-master-production-schedule/element.ts";
import { e4_1_5 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/element.ts";
import { e4_1_5_1 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.1-maintain-master-data/element.ts";
import { e4_1_5_2 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.2-determine-finished-goods-inventory-requirements-at-destination/element.ts";
import { e4_1_5_3 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.3-determine-product-storage-facility-requirements/element.ts";
import { e4_1_5_4 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.4-calculate-requirements-at-destination/element.ts";
import { e4_1_5_5 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.5-calculate-consolidation-at-source/element.ts";
import { e4_1_5_6 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.6-manage-collaborative-replenishment-planning/element.ts";
import { e4_1_5_7 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.7-calculate-and-optimize-destination-dispatch-plan/element.ts";
import { e4_1_5_8 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.8-manage-dispatch-plan-attainment/element.ts";
import { e4_1_5_9 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.9-calculate-and-optimize-destination-load-plans/element.ts";
import { e4_1_5_10 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.10-manage-partner-load-plan/element.ts";
import { e4_1_5_11 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.11-manage-cost-of-supply/element.ts";
import { e4_1_5_12 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.12-manage-capacity-utilization/element.ts";
import { e4_1_6 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.6-establish-distribution-planning-constraints/element.ts";
import { e4_1_6_1 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.6-establish-distribution-planning-constraints/4.1.6.1-establish-distribution-center-layout-constraints/element.ts";
import { e4_1_6_2 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.6-establish-distribution-planning-constraints/4.1.6.2-establish-inventory-management-constraints/element.ts";
import { e4_1_6_3 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.6-establish-distribution-planning-constraints/4.1.6.3-establish-transportation-management-constraints/element.ts";
import { e4_1_6_4 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.6-establish-distribution-planning-constraints/4.1.6.4-establish-storage-management-constraints/element.ts";
import { e4_1_7 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.7-review-distribution-planning-policies/element.ts";
import { e4_1_7_1 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.7-review-distribution-planning-policies/4.1.7.1-review-distribution-network/element.ts";
import { e4_1_7_2 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.7-review-distribution-planning-policies/4.1.7.2-establish-sourcing-relationships/element.ts";
import { e4_1_7_3 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.7-review-distribution-planning-policies/4.1.7.3-establish-dynamic-deployment-policies/element.ts";
import { e4_1_8 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.8-develop-quality-standards-and-procedures/element.ts";
import { e4_1_8_1 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.8-develop-quality-standards-and-procedures/4.1.8.1-establish-quality-targets/element.ts";
import { e4_1_8_2 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.8-develop-quality-standards-and-procedures/4.1.8.2-develop-standard-testing-procedures/element.ts";
import { e4_1_8_3 } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.8-develop-quality-standards-and-procedures/4.1.8.3-communicate-quality-specifications/element.ts";
import { e4_2 } from "./4.2-procure-materials-and-services/element.ts";
import { e4_2_1 } from "./4.2-procure-materials-and-services/4.2.1-provide-sourcing-governance/element.ts";
import { e4_2_1_1 } from "./4.2-procure-materials-and-services/4.2.1-provide-sourcing-governance/4.2.1.1-develop-procurement-plan/element.ts";
import { e4_2_1_2 } from "./4.2-procure-materials-and-services/4.2.1-provide-sourcing-governance/4.2.1.2-clarify-purchasing-requirements/element.ts";
import { e4_2_1_3 } from "./4.2-procure-materials-and-services/4.2.1-provide-sourcing-governance/4.2.1.3-establish-materials-management-contingency-plans/element.ts";
import { e4_2_1_4 } from "./4.2-procure-materials-and-services/4.2.1-provide-sourcing-governance/4.2.1.4-match-needs-to-supply-capabilities/element.ts";
import { e4_2_1_5 } from "./4.2-procure-materials-and-services/4.2.1-provide-sourcing-governance/4.2.1.5-analyze-organization-s-spend-profile/element.ts";
import { e4_2_1_6 } from "./4.2-procure-materials-and-services/4.2.1-provide-sourcing-governance/4.2.1.6-seek-opportunities-to-improve-efficiency-and-value/element.ts";
import { e4_2_1_7 } from "./4.2-procure-materials-and-services/4.2.1-provide-sourcing-governance/4.2.1.7-collaborate-with-suppliers-to-align-with-long-term-business-goals/element.ts";
import { e4_2_2 } from "./4.2-procure-materials-and-services/4.2.2-develop-category-plan/element.ts";
import { e4_2_2_1 } from "./4.2-procure-materials-and-services/4.2.2-develop-category-plan/4.2.2.1-analyze-category-product-positioning-and-performance/element.ts";
import { e4_2_2_2 } from "./4.2-procure-materials-and-services/4.2.2-develop-category-plan/4.2.2.2-forecast-demand-for-each-category-by-market/element.ts";
import { e4_2_2_3 } from "./4.2-procure-materials-and-services/4.2.2-develop-category-plan/4.2.2.3-assign-revenue-and-margin-targets-to-each-category/element.ts";
import { e4_2_3 } from "./4.2-procure-materials-and-services/4.2.3-select-suppliers-and-develop-maintain-contracts/element.ts";
import { e4_2_3_1 } from "./4.2-procure-materials-and-services/4.2.3-select-suppliers-and-develop-maintain-contracts/4.2.3.1-select-suppliers/element.ts";
import { e4_2_3_2 } from "./4.2-procure-materials-and-services/4.2.3-select-suppliers-and-develop-maintain-contracts/4.2.3.2-certify-and-validate-suppliers/element.ts";
import { e4_2_3_3 } from "./4.2-procure-materials-and-services/4.2.3-select-suppliers-and-develop-maintain-contracts/4.2.3.3-negotiate-and-establish-contracts/element.ts";
import { e4_2_3_4 } from "./4.2-procure-materials-and-services/4.2.3-select-suppliers-and-develop-maintain-contracts/4.2.3.4-manage-contracts/element.ts";
import { e4_2_4 } from "./4.2-procure-materials-and-services/4.2.4-order-materials-and-services/element.ts";
import { e4_2_4_1 } from "./4.2-procure-materials-and-services/4.2.4-order-materials-and-services/4.2.4.1-process-review-requisitions/element.ts";
import { e4_2_4_2 } from "./4.2-procure-materials-and-services/4.2.4-order-materials-and-services/4.2.4.2-approve-requisitions/element.ts";
import { e4_2_4_3 } from "./4.2-procure-materials-and-services/4.2.4-order-materials-and-services/4.2.4.3-solicit-supplier-quotes/element.ts";
import { e4_2_4_4 } from "./4.2-procure-materials-and-services/4.2.4-order-materials-and-services/4.2.4.4-create-distribute-purchase-orders/element.ts";
import { e4_2_4_5 } from "./4.2-procure-materials-and-services/4.2.4-order-materials-and-services/4.2.4.5-expedite-orders-and-satisfy-inquiries/element.ts";
import { e4_2_4_6 } from "./4.2-procure-materials-and-services/4.2.4-order-materials-and-services/4.2.4.6-reconcile-purchase-orders/element.ts";
import { e4_2_4_7 } from "./4.2-procure-materials-and-services/4.2.4-order-materials-and-services/4.2.4.7-research-resolve-order-exceptions/element.ts";
import { e4_2_5 } from "./4.2-procure-materials-and-services/4.2.5-manage-suppliers/element.ts";
import { e4_2_5_1 } from "./4.2-procure-materials-and-services/4.2.5-manage-suppliers/4.2.5.1-monitor-manage-supplier-information/element.ts";
import { e4_2_5_2 } from "./4.2-procure-materials-and-services/4.2.5-manage-suppliers/4.2.5.2-prepare-analyze-procurement-and-supplier-performance/element.ts";
import { e4_2_5_3 } from "./4.2-procure-materials-and-services/4.2.5-manage-suppliers/4.2.5.3-support-inventory-and-production-processes/element.ts";
import { e4_2_5_4 } from "./4.2-procure-materials-and-services/4.2.5-manage-suppliers/4.2.5.4-monitor-quality-of-product-delivered/element.ts";
import { e4_3 } from "./4.3-produce-assemble-test-product/element.ts";
import { e4_3_1 } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/element.ts";
import { e4_3_1_1 } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.1-model-and-simulate-plant/element.ts";
import { e4_3_1_2 } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.2-generate-line-level-plan/element.ts";
import { e4_3_1_3 } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.3-generate-detailed-schedule/element.ts";
import { e4_3_1_4 } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.4-schedule-production-orders-and-create-lots/element.ts";
import { e4_3_1_5 } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.5-plan-for-preventive-maintenance/element.ts";
import { e4_3_1_6 } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.6-request-unplanned-maintenance/element.ts";
import { e4_3_1_7 } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.7-release-production-orders-and-create-lots/element.ts";
import { e4_3_2 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/element.ts";
import { e4_3_2_1 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.1-manage-raw-material-inventory/element.ts";
import { e4_3_2_2 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.2-execute-detailed-line-schedule/element.ts";
import { e4_3_2_3 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.3-report-maintenance-issues/element.ts";
import { e4_3_2_4 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.4-rerun-defective-items/element.ts";
import { e4_3_2_5 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.5-monitor-and-optimize-production-process/element.ts";
import { e4_3_2_5_1 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.5-monitor-and-optimize-production-process/4.3.2.5.1-automate-and-control-plant/element.ts";
import { e4_3_2_5_2 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.5-monitor-and-optimize-production-process/4.3.2.5.2-perform-advanced-process-control/element.ts";
import { e4_3_2_5_3 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.5-monitor-and-optimize-production-process/4.3.2.5.3-perform-real-time-optimization/element.ts";
import { e4_3_2_5_4 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.5-monitor-and-optimize-production-process/4.3.2.5.4-manage-plant-alarms-and-alerts/element.ts";
import { e4_3_2_6 } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.6-assess-production-performance/element.ts";
import { e4_3_3 } from "./4.3-produce-assemble-test-product/4.3.3-perform-quality-testing/element.ts";
import { e4_3_3_1 } from "./4.3-produce-assemble-test-product/4.3.3-perform-quality-testing/4.3.3.1-calibrate-test-equipment/element.ts";
import { e4_3_3_2 } from "./4.3-produce-assemble-test-product/4.3.3-perform-quality-testing/4.3.3.2-perform-testing-using-the-standard-testing-procedure/element.ts";
import { e4_3_3_3 } from "./4.3-produce-assemble-test-product/4.3.3-perform-quality-testing/4.3.3.3-manage-quality-samples/element.ts";
import { e4_3_3_4 } from "./4.3-produce-assemble-test-product/4.3.3-perform-quality-testing/4.3.3.4-record-test-results/element.ts";
import { e4_3_3_5 } from "./4.3-produce-assemble-test-product/4.3.3-perform-quality-testing/4.3.3.5-track-and-analyze-non-conformance-trends/element.ts";
import { e4_3_3_6 } from "./4.3-produce-assemble-test-product/4.3.3-perform-quality-testing/4.3.3.6-perform-root-cause-analysis/element.ts";
import { e4_3_4 } from "./4.3-produce-assemble-test-product/4.3.4-maintain-production-records-and-manage-lot-traceability/element.ts";
import { e4_3_4_1 } from "./4.3-produce-assemble-test-product/4.3.4-maintain-production-records-and-manage-lot-traceability/4.3.4.1-determine-lot-numbering-system/element.ts";
import { e4_3_4_2 } from "./4.3-produce-assemble-test-product/4.3.4-maintain-production-records-and-manage-lot-traceability/4.3.4.2-determine-lot-use/element.ts";
import { e4_4 } from "./4.4-manage-logistics-and-warehousing/element.ts";
import { e4_4_1 } from "./4.4-manage-logistics-and-warehousing/4.4.1-provide-logistics-governance/element.ts";
import { e4_4_1_1 } from "./4.4-manage-logistics-and-warehousing/4.4.1-provide-logistics-governance/4.4.1.1-translate-customer-service-requirements-into-logistics-requirements/element.ts";
import { e4_4_1_2 } from "./4.4-manage-logistics-and-warehousing/4.4.1-provide-logistics-governance/4.4.1.2-design-logistics-network/element.ts";
import { e4_4_1_3 } from "./4.4-manage-logistics-and-warehousing/4.4.1-provide-logistics-governance/4.4.1.3-communicate-outsourcing-needs/element.ts";
import { e4_4_1_4 } from "./4.4-manage-logistics-and-warehousing/4.4.1-provide-logistics-governance/4.4.1.4-develop-and-maintain-delivery-service-policy/element.ts";
import { e4_4_1_5 } from "./4.4-manage-logistics-and-warehousing/4.4.1-provide-logistics-governance/4.4.1.5-optimize-transportation-schedules-and-costs/element.ts";
import { e4_4_1_6 } from "./4.4-manage-logistics-and-warehousing/4.4.1-provide-logistics-governance/4.4.1.6-define-key-performance-measures/element.ts";
import { e4_4_1_7 } from "./4.4-manage-logistics-and-warehousing/4.4.1-provide-logistics-governance/4.4.1.7-define-reverse-logistics-strategy/element.ts";
import { e4_4_2 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/element.ts";
import { e4_4_2_1 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/4.4.2.1-plan-inbound-material-receipts/element.ts";
import { e4_4_2_2 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/4.4.2.2-manage-inbound-material-flow/element.ts";
import { e4_4_2_3 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/4.4.2.3-monitor-inbound-delivery-performance/element.ts";
import { e4_4_2_4 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/4.4.2.4-manage-flow-of-returned-products/element.ts";
import { e4_4_2_5 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/4.4.2.5-manage-disposition-of-returned-products/element.ts";
import { e4_4_2_5_1 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/4.4.2.5-manage-disposition-of-returned-products/4.4.2.5.1-determine-quality-of-controlled-part/element.ts";
import { e4_4_2_5_2 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/4.4.2.5-manage-disposition-of-returned-products/4.4.2.5.2-perform-salvage-activities/element.ts";
import { e4_4_2_5_3 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/4.4.2.5-manage-disposition-of-returned-products/4.4.2.5.3-manage-repair-refurbishment/element.ts";
import { e4_4_2_5_4 } from "./4.4-manage-logistics-and-warehousing/4.4.2-plan-and-manage-inbound-material-flow/4.4.2.5-manage-disposition-of-returned-products/4.4.2.5.4-return-to-finished-goods-inventory/element.ts";
import { e4_4_3 } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/element.ts";
import { e4_4_3_1 } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.1-manage-and-track-inventory-deployment/element.ts";
import { e4_4_3_2 } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.2-receive-inspect-and-store-inbound-deliveries/element.ts";
import { e4_4_3_3 } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.3-track-product-availability/element.ts";
import { e4_4_3_4 } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.4-pick-pack-and-ship-product-for-delivery/element.ts";
import { e4_4_3_5 } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.5-track-inventory-accuracy/element.ts";
import { e4_4_3_6 } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.6-track-third-party-logistics-storage-and-shipping-performance/element.ts";
import { e4_4_3_7 } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.7-manage-physical-finished-goods-inventory/element.ts";
import { e4_4_3_8 } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.8-manage-warehouse-transfers/element.ts";
import { e4_4_4 } from "./4.4-manage-logistics-and-warehousing/4.4.4-operate-outbound-transportation/element.ts";
import { e4_4_4_1 } from "./4.4-manage-logistics-and-warehousing/4.4.4-operate-outbound-transportation/4.4.4.1-plan-transport-and-deliver-outbound-product/element.ts";
import { e4_4_4_2 } from "./4.4-manage-logistics-and-warehousing/4.4.4-operate-outbound-transportation/4.4.4.2-track-carrier-delivery-performance/element.ts";
import { e4_4_4_3 } from "./4.4-manage-logistics-and-warehousing/4.4.4-operate-outbound-transportation/4.4.4.3-manage-transportation-fleet/element.ts";
import { e4_4_4_4 } from "./4.4-manage-logistics-and-warehousing/4.4.4-operate-outbound-transportation/4.4.4.4-process-and-audit-carrier-invoices-and-documents/element.ts";
import { e4_4_5 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/element.ts";
import { e4_4_5_1 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.1-confirm-specific-last-mile-delivery-service-requirements-for-individual-customer/element.ts";
import { e4_4_5_1_1 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.1-confirm-specific-last-mile-delivery-service-requirements-for-individual-customer/4.4.5.1.1-process-customer-request/element.ts";
import { e4_4_5_1_2 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.1-confirm-specific-last-mile-delivery-service-requirements-for-individual-customer/4.4.5.1.2-create-customer-profile/element.ts";
import { e4_4_5_1_3 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.1-confirm-specific-last-mile-delivery-service-requirements-for-individual-customer/4.4.5.1.3-generate-last-mile-delivery-order/element.ts";
import { e4_4_5_2 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.2-identify-and-schedule-resources-to-meet-last-mile-delivery-requirements/element.ts";
import { e4_4_5_2_1 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.2-identify-and-schedule-resources-to-meet-last-mile-delivery-requirements/4.4.5.2.1-create-resourcing-plan-and-schedule/element.ts";
import { e4_4_5_2_2 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.2-identify-and-schedule-resources-to-meet-last-mile-delivery-requirements/4.4.5.2.2-create-last-mile-delivery-service-order-fulfillment-schedule/element.ts";
import { e4_4_5_3 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.3-provide-last-mile-delivery-service-to-specific-customers/element.ts";
import { e4_4_5_3_1 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.3-provide-last-mile-delivery-service-to-specific-customers/4.4.5.3.1-organize-daily-last-mile-delivery-order-fulfillment-schedule/element.ts";
import { e4_4_5_3_2 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.3-provide-last-mile-delivery-service-to-specific-customers/4.4.5.3.2-execute-product-delivery/element.ts";
import { e4_4_5_3_3 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.3-provide-last-mile-delivery-service-to-specific-customers/4.4.5.3.3-manage-last-mile-delivery-order-fulfillment/element.ts";
import { e4_4_5_4 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.4-ensure-quality-of-last-mile-delivery/element.ts";
import { e4_4_5_4_1 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.4-ensure-quality-of-last-mile-delivery/4.4.5.4.1-identify-completed-last-mile-delivery-orders-for-feedback/element.ts";
import { e4_4_5_4_2 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.4-ensure-quality-of-last-mile-delivery/4.4.5.4.2-identify-incomplete-last-mile-delivery-orders-and-last-mile-delivery-service-failures/element.ts";
import { e4_4_5_4_3 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.4-ensure-quality-of-last-mile-delivery/4.4.5.4.3-solicit-customer-feedback-on-last-mile-services-delivered/element.ts";
import { e4_4_5_4_4 } from "./4.4-manage-logistics-and-warehousing/4.4.5-deliver-last-mile-delivery-services/4.4.5.4-ensure-quality-of-last-mile-delivery/4.4.5.4.4-process-customer-feedback-on-last-mile-services-delivered/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e4,
  e4_1,
  e4_1_1,
  e4_1_1_1,
  e4_1_1_2,
  e4_1_1_3,
  e4_1_1_4,
  e4_1_1_5,
  e4_1_1_6,
  e4_1_1_7,
  e4_1_1_8,
  e4_1_1_9,
  e4_1_2,
  e4_1_2_1,
  e4_1_2_2,
  e4_1_2_3,
  e4_1_2_4,
  e4_1_2_5,
  e4_1_2_6,
  e4_1_2_7,
  e4_1_3,
  e4_1_3_1,
  e4_1_3_2,
  e4_1_3_3,
  e4_1_3_4,
  e4_1_3_5,
  e4_1_3_6,
  e4_1_4,
  e4_1_4_1,
  e4_1_4_2,
  e4_1_4_3,
  e4_1_5,
  e4_1_5_1,
  e4_1_5_2,
  e4_1_5_3,
  e4_1_5_4,
  e4_1_5_5,
  e4_1_5_6,
  e4_1_5_7,
  e4_1_5_8,
  e4_1_5_9,
  e4_1_5_10,
  e4_1_5_11,
  e4_1_5_12,
  e4_1_6,
  e4_1_6_1,
  e4_1_6_2,
  e4_1_6_3,
  e4_1_6_4,
  e4_1_7,
  e4_1_7_1,
  e4_1_7_2,
  e4_1_7_3,
  e4_1_8,
  e4_1_8_1,
  e4_1_8_2,
  e4_1_8_3,
  e4_2,
  e4_2_1,
  e4_2_1_1,
  e4_2_1_2,
  e4_2_1_3,
  e4_2_1_4,
  e4_2_1_5,
  e4_2_1_6,
  e4_2_1_7,
  e4_2_2,
  e4_2_2_1,
  e4_2_2_2,
  e4_2_2_3,
  e4_2_3,
  e4_2_3_1,
  e4_2_3_2,
  e4_2_3_3,
  e4_2_3_4,
  e4_2_4,
  e4_2_4_1,
  e4_2_4_2,
  e4_2_4_3,
  e4_2_4_4,
  e4_2_4_5,
  e4_2_4_6,
  e4_2_4_7,
  e4_2_5,
  e4_2_5_1,
  e4_2_5_2,
  e4_2_5_3,
  e4_2_5_4,
  e4_3,
  e4_3_1,
  e4_3_1_1,
  e4_3_1_2,
  e4_3_1_3,
  e4_3_1_4,
  e4_3_1_5,
  e4_3_1_6,
  e4_3_1_7,
  e4_3_2,
  e4_3_2_1,
  e4_3_2_2,
  e4_3_2_3,
  e4_3_2_4,
  e4_3_2_5,
  e4_3_2_5_1,
  e4_3_2_5_2,
  e4_3_2_5_3,
  e4_3_2_5_4,
  e4_3_2_6,
  e4_3_3,
  e4_3_3_1,
  e4_3_3_2,
  e4_3_3_3,
  e4_3_3_4,
  e4_3_3_5,
  e4_3_3_6,
  e4_3_4,
  e4_3_4_1,
  e4_3_4_2,
  e4_4,
  e4_4_1,
  e4_4_1_1,
  e4_4_1_2,
  e4_4_1_3,
  e4_4_1_4,
  e4_4_1_5,
  e4_4_1_6,
  e4_4_1_7,
  e4_4_2,
  e4_4_2_1,
  e4_4_2_2,
  e4_4_2_3,
  e4_4_2_4,
  e4_4_2_5,
  e4_4_2_5_1,
  e4_4_2_5_2,
  e4_4_2_5_3,
  e4_4_2_5_4,
  e4_4_3,
  e4_4_3_1,
  e4_4_3_2,
  e4_4_3_3,
  e4_4_3_4,
  e4_4_3_5,
  e4_4_3_6,
  e4_4_3_7,
  e4_4_3_8,
  e4_4_4,
  e4_4_4_1,
  e4_4_4_2,
  e4_4_4_3,
  e4_4_4_4,
  e4_4_5,
  e4_4_5_1,
  e4_4_5_1_1,
  e4_4_5_1_2,
  e4_4_5_1_3,
  e4_4_5_2,
  e4_4_5_2_1,
  e4_4_5_2_2,
  e4_4_5_3,
  e4_4_5_3_1,
  e4_4_5_3_2,
  e4_4_5_3_3,
  e4_4_5_4,
  e4_4_5_4_1,
  e4_4_5_4_2,
  e4_4_5_4_3,
  e4_4_5_4_4,
];
