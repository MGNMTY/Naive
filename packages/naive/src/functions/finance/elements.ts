// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e9 } from "./element.ts";
import { e9_1 } from "./9.1-perform-planning-and-management-accounting/element.ts";
import { e9_1_1 } from "./9.1-perform-planning-and-management-accounting/9.1.1-develop-and-manage-financial-resources-strategy/element.ts";
import { e9_1_2 } from "./9.1-perform-planning-and-management-accounting/9.1.2-perform-planning-budgeting-forecasting/element.ts";
import { e9_1_2_1 } from "./9.1-perform-planning-and-management-accounting/9.1.2-perform-planning-budgeting-forecasting/9.1.2.1-develop-and-maintain-budget-policies-and-procedures/element.ts";
import { e9_1_2_2 } from "./9.1-perform-planning-and-management-accounting/9.1.2-perform-planning-budgeting-forecasting/9.1.2.2-prepare-periodic-budgets-and-plans/element.ts";
import { e9_1_2_3 } from "./9.1-perform-planning-and-management-accounting/9.1.2-perform-planning-budgeting-forecasting/9.1.2.3-operationalize-and-implement-plans-to-achieve-budget/element.ts";
import { e9_1_2_4 } from "./9.1-perform-planning-and-management-accounting/9.1.2-perform-planning-budgeting-forecasting/9.1.2.4-prepare-periodic-financial-forecasts/element.ts";
import { e9_1_2_5 } from "./9.1-perform-planning-and-management-accounting/9.1.2-perform-planning-budgeting-forecasting/9.1.2.5-perform-variance-analysis-against-forecasts-and-budgets/element.ts";
import { e9_1_3 } from "./9.1-perform-planning-and-management-accounting/9.1.3-perform-cost-accounting-and-control/element.ts";
import { e9_1_3_1 } from "./9.1-perform-planning-and-management-accounting/9.1.3-perform-cost-accounting-and-control/9.1.3.1-perform-inventory-accounting/element.ts";
import { e9_1_3_2 } from "./9.1-perform-planning-and-management-accounting/9.1.3-perform-cost-accounting-and-control/9.1.3.2-perform-profit-center-accounting/element.ts";
import { e9_1_3_3 } from "./9.1-perform-planning-and-management-accounting/9.1.3-perform-cost-accounting-and-control/9.1.3.3-perform-cost-of-sales-analysis/element.ts";
import { e9_1_3_4 } from "./9.1-perform-planning-and-management-accounting/9.1.3-perform-cost-accounting-and-control/9.1.3.4-perform-product-costing/element.ts";
import { e9_1_3_5 } from "./9.1-perform-planning-and-management-accounting/9.1.3-perform-cost-accounting-and-control/9.1.3.5-perform-variance-analysis/element.ts";
import { e9_1_3_6 } from "./9.1-perform-planning-and-management-accounting/9.1.3-perform-cost-accounting-and-control/9.1.3.6-report-on-profitability/element.ts";
import { e9_1_4 } from "./9.1-perform-planning-and-management-accounting/9.1.4-perform-cost-management/element.ts";
import { e9_1_4_1 } from "./9.1-perform-planning-and-management-accounting/9.1.4-perform-cost-management/9.1.4.1-determine-key-cost-drivers/element.ts";
import { e9_1_4_2 } from "./9.1-perform-planning-and-management-accounting/9.1.4-perform-cost-management/9.1.4.2-measure-cost-drivers/element.ts";
import { e9_1_4_3 } from "./9.1-perform-planning-and-management-accounting/9.1.4-perform-cost-management/9.1.4.3-determine-critical-activities/element.ts";
import { e9_1_4_4 } from "./9.1-perform-planning-and-management-accounting/9.1.4-perform-cost-management/9.1.4.4-manage-asset-resource-deployment-and-utilization/element.ts";
import { e9_1_5 } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/element.ts";
import { e9_1_5_1 } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/9.1.5.1-assess-customer-and-product-profitability/element.ts";
import { e9_1_5_2 } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/9.1.5.2-evaluate-new-products/element.ts";
import { e9_1_5_3 } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/9.1.5.3-perform-life-cycle-costing/element.ts";
import { e9_1_5_4 } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/9.1.5.4-optimize-customer-and-product-mix/element.ts";
import { e9_1_5_5 } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/9.1.5.5-track-performance-of-new-customer-and-product-strategies/element.ts";
import { e9_1_5_6 } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/9.1.5.6-prepare-activity-based-performance-measures/element.ts";
import { e9_1_5_7 } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/9.1.5.7-manage-continuous-cost-improvement/element.ts";
import { e9_2 } from "./9.2-perform-revenue-accounting/element.ts";
import { e9_2_1 } from "./9.2-perform-revenue-accounting/9.2.1-process-customer-credit/element.ts";
import { e9_2_1_1 } from "./9.2-perform-revenue-accounting/9.2.1-process-customer-credit/9.2.1.1-establish-credit-policies/element.ts";
import { e9_2_1_2 } from "./9.2-perform-revenue-accounting/9.2.1-process-customer-credit/9.2.1.2-analyze-approve-new-account-applications/element.ts";
import { e9_2_1_3 } from "./9.2-perform-revenue-accounting/9.2.1-process-customer-credit/9.2.1.3-analyze-credit-scoring-history/element.ts";
import { e9_2_1_4 } from "./9.2-perform-revenue-accounting/9.2.1-process-customer-credit/9.2.1.4-forecast-credit-scoring-requirement/element.ts";
import { e9_2_1_5 } from "./9.2-perform-revenue-accounting/9.2.1-process-customer-credit/9.2.1.5-review-existing-accounts/element.ts";
import { e9_2_1_6 } from "./9.2-perform-revenue-accounting/9.2.1-process-customer-credit/9.2.1.6-produce-credit-collection-reports/element.ts";
import { e9_2_1_7 } from "./9.2-perform-revenue-accounting/9.2.1-process-customer-credit/9.2.1.7-reinstate-or-suspend-accounts-based-on-credit-policies/element.ts";
import { e9_2_2 } from "./9.2-perform-revenue-accounting/9.2.2-invoice-customer/element.ts";
import { e9_2_2_1 } from "./9.2-perform-revenue-accounting/9.2.2-invoice-customer/9.2.2.1-maintain-customer-product-master-files/element.ts";
import { e9_2_2_2 } from "./9.2-perform-revenue-accounting/9.2.2-invoice-customer/9.2.2.2-generate-customer-billing-data/element.ts";
import { e9_2_2_3 } from "./9.2-perform-revenue-accounting/9.2.2-invoice-customer/9.2.2.3-transmit-billing-data-to-customers/element.ts";
import { e9_2_2_4 } from "./9.2-perform-revenue-accounting/9.2.2-invoice-customer/9.2.2.4-post-receivable-entries/element.ts";
import { e9_2_2_5 } from "./9.2-perform-revenue-accounting/9.2.2-invoice-customer/9.2.2.5-resolve-customer-billing-inquiries/element.ts";
import { e9_2_3 } from "./9.2-perform-revenue-accounting/9.2.3-process-accounts-receivable-ar/element.ts";
import { e9_2_3_1 } from "./9.2-perform-revenue-accounting/9.2.3-process-accounts-receivable-ar/9.2.3.1-establish-ar-policies/element.ts";
import { e9_2_3_2 } from "./9.2-perform-revenue-accounting/9.2.3-process-accounts-receivable-ar/9.2.3.2-receive-deposit-customer-payments/element.ts";
import { e9_2_3_3 } from "./9.2-perform-revenue-accounting/9.2.3-process-accounts-receivable-ar/9.2.3.3-apply-cash-remittances/element.ts";
import { e9_2_3_4 } from "./9.2-perform-revenue-accounting/9.2.3-process-accounts-receivable-ar/9.2.3.4-prepare-ar-reports/element.ts";
import { e9_2_3_5 } from "./9.2-perform-revenue-accounting/9.2.3-process-accounts-receivable-ar/9.2.3.5-post-ar-activity-to-the-general-ledger/element.ts";
import { e9_2_4 } from "./9.2-perform-revenue-accounting/9.2.4-manage-and-process-collections/element.ts";
import { e9_2_4_1 } from "./9.2-perform-revenue-accounting/9.2.4-manage-and-process-collections/9.2.4.1-establish-policies-for-delinquent-accounts/element.ts";
import { e9_2_4_2 } from "./9.2-perform-revenue-accounting/9.2.4-manage-and-process-collections/9.2.4.2-analyze-delinquent-account-balances/element.ts";
import { e9_2_4_3 } from "./9.2-perform-revenue-accounting/9.2.4-manage-and-process-collections/9.2.4.3-correspond-negotiate-with-delinquent-accounts/element.ts";
import { e9_2_4_4 } from "./9.2-perform-revenue-accounting/9.2.4-manage-and-process-collections/9.2.4.4-discuss-account-resolution-with-internal-parties/element.ts";
import { e9_2_4_5 } from "./9.2-perform-revenue-accounting/9.2.4-manage-and-process-collections/9.2.4.5-process-adjustments-write-off-balances/element.ts";
import { e9_2_4_6 } from "./9.2-perform-revenue-accounting/9.2.4-manage-and-process-collections/9.2.4.6-perform-recovery-workout/element.ts";
import { e9_2_4_7 } from "./9.2-perform-revenue-accounting/9.2.4-manage-and-process-collections/9.2.4.7-manage-default-accounts/element.ts";
import { e9_2_5 } from "./9.2-perform-revenue-accounting/9.2.5-manage-and-process-adjustments-deductions/element.ts";
import { e9_2_5_1 } from "./9.2-perform-revenue-accounting/9.2.5-manage-and-process-adjustments-deductions/9.2.5.1-establish-policies-procedures-for-adjustments/element.ts";
import { e9_2_5_2 } from "./9.2-perform-revenue-accounting/9.2.5-manage-and-process-adjustments-deductions/9.2.5.2-analyze-adjustments/element.ts";
import { e9_2_5_3 } from "./9.2-perform-revenue-accounting/9.2.5-manage-and-process-adjustments-deductions/9.2.5.3-correspond-negotiate-with-customer/element.ts";
import { e9_2_5_4 } from "./9.2-perform-revenue-accounting/9.2.5-manage-and-process-adjustments-deductions/9.2.5.4-discuss-resolution-with-internal-parties/element.ts";
import { e9_2_5_5 } from "./9.2-perform-revenue-accounting/9.2.5-manage-and-process-adjustments-deductions/9.2.5.5-prepare-chargeback-invoices/element.ts";
import { e9_2_5_6 } from "./9.2-perform-revenue-accounting/9.2.5-manage-and-process-adjustments-deductions/9.2.5.6-process-related-entries/element.ts";
import { e9_3 } from "./9.3-perform-general-accounting-and-reporting/element.ts";
import { e9_3_1 } from "./9.3-perform-general-accounting-and-reporting/9.3.1-manage-financial-policies-and-procedures/element.ts";
import { e9_3_1_1 } from "./9.3-perform-general-accounting-and-reporting/9.3.1-manage-financial-policies-and-procedures/9.3.1.1-negotiate-service-level-agreements/element.ts";
import { e9_3_1_2 } from "./9.3-perform-general-accounting-and-reporting/9.3.1-manage-financial-policies-and-procedures/9.3.1.2-establish-accounting-policies/element.ts";
import { e9_3_1_3 } from "./9.3-perform-general-accounting-and-reporting/9.3.1-manage-financial-policies-and-procedures/9.3.1.3-publish-accounting-policies/element.ts";
import { e9_3_1_4 } from "./9.3-perform-general-accounting-and-reporting/9.3.1-manage-financial-policies-and-procedures/9.3.1.4-set-and-enforce-approval-limits/element.ts";
import { e9_3_1_5 } from "./9.3-perform-general-accounting-and-reporting/9.3.1-manage-financial-policies-and-procedures/9.3.1.5-establish-common-financial-systems/element.ts";
import { e9_3_2 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/element.ts";
import { e9_3_2_1 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/9.3.2.1-maintain-chart-of-accounts/element.ts";
import { e9_3_2_2 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/9.3.2.2-process-journal-entries/element.ts";
import { e9_3_2_3 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/9.3.2.3-process-allocations/element.ts";
import { e9_3_2_4 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/9.3.2.4-process-period-end-adjustments/element.ts";
import { e9_3_2_5 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/9.3.2.5-post-and-reconcile-intercompany-transactions/element.ts";
import { e9_3_2_6 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/9.3.2.6-reconcile-general-ledger-accounts/element.ts";
import { e9_3_2_7 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/9.3.2.7-perform-consolidations-and-process-eliminations/element.ts";
import { e9_3_2_8 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/9.3.2.8-prepare-trial-balance/element.ts";
import { e9_3_2_9 } from "./9.3-perform-general-accounting-and-reporting/9.3.2-perform-general-accounting/9.3.2.9-prepare-and-post-management-adjustments/element.ts";
import { e9_3_3 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/element.ts";
import { e9_3_3_1 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.1-establish-fixed-asset-policies-and-procedures/element.ts";
import { e9_3_3_2 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.2-maintain-fixed-asset-master-data-files/element.ts";
import { e9_3_3_3 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.3-process-and-record-fixed-asset-additions-and-retires/element.ts";
import { e9_3_3_4 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.4-process-and-record-fixed-asset-adjustments-enhancements-revaluations-and-transfers/element.ts";
import { e9_3_3_5 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.5-process-and-record-fixed-asset-maintenance-and-repair-expenses/element.ts";
import { e9_3_3_6 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.6-calculate-and-record-depreciation-expense/element.ts";
import { e9_3_3_7 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.7-reconcile-fixed-asset-ledger/element.ts";
import { e9_3_3_8 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.8-track-fixed-assets-including-physical-inventory/element.ts";
import { e9_3_3_9 } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.9-provide-fixed-asset-data-to-support-tax-statutory-and-regulatory-reporting/element.ts";
import { e9_3_4 } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/element.ts";
import { e9_3_4_1 } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.1-prepare-business-unit-financial-statements/element.ts";
import { e9_3_4_2 } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.2-prepare-consolidated-financial-statements/element.ts";
import { e9_3_4_3 } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.3-perform-business-unit-reporting-review-management-reports/element.ts";
import { e9_3_4_4 } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.4-perform-consolidated-reporting-review-of-cost-management-reports/element.ts";
import { e9_3_4_5 } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.5-prepare-statements-for-board-review/element.ts";
import { e9_3_4_6 } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.6-produce-quarterly-annual-filings-and-shareholder-reports/element.ts";
import { e9_3_4_7 } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.7-produce-regulatory-reports/element.ts";
import { e9_3_4_8 } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.8-perform-legal-and-management-consolidation/element.ts";
import { e9_4 } from "./9.4-manage-fixed-asset-project-accounting/element.ts";
import { e9_4_1 } from "./9.4-manage-fixed-asset-project-accounting/9.4.1-perform-capital-planning-and-project-approval/element.ts";
import { e9_4_1_1 } from "./9.4-manage-fixed-asset-project-accounting/9.4.1-perform-capital-planning-and-project-approval/9.4.1.1-develop-capital-investment-policies-and-procedures/element.ts";
import { e9_4_1_2 } from "./9.4-manage-fixed-asset-project-accounting/9.4.1-perform-capital-planning-and-project-approval/9.4.1.2-develop-and-approve-capital-expenditure-plans-and-budgets/element.ts";
import { e9_4_1_3 } from "./9.4-manage-fixed-asset-project-accounting/9.4.1-perform-capital-planning-and-project-approval/9.4.1.3-review-and-approve-capital-projects-and-fixed-asset-acquisitions/element.ts";
import { e9_4_1_4 } from "./9.4-manage-fixed-asset-project-accounting/9.4.1-perform-capital-planning-and-project-approval/9.4.1.4-conduct-financial-justification-for-project-approval/element.ts";
import { e9_4_2 } from "./9.4-manage-fixed-asset-project-accounting/9.4.2-perform-capital-project-accounting/element.ts";
import { e9_4_2_1 } from "./9.4-manage-fixed-asset-project-accounting/9.4.2-perform-capital-project-accounting/9.4.2.1-create-project-account-codes/element.ts";
import { e9_4_2_2 } from "./9.4-manage-fixed-asset-project-accounting/9.4.2-perform-capital-project-accounting/9.4.2.2-record-project-related-transactions/element.ts";
import { e9_4_2_3 } from "./9.4-manage-fixed-asset-project-accounting/9.4.2-perform-capital-project-accounting/9.4.2.3-monitor-and-track-capital-projects-and-budget-spending/element.ts";
import { e9_4_2_4 } from "./9.4-manage-fixed-asset-project-accounting/9.4.2-perform-capital-project-accounting/9.4.2.4-close-capitalize-projects/element.ts";
import { e9_4_2_5 } from "./9.4-manage-fixed-asset-project-accounting/9.4.2-perform-capital-project-accounting/9.4.2.5-measure-financial-returns-on-completed-capital-projects/element.ts";
import { e9_5 } from "./9.5-process-payroll/element.ts";
import { e9_5_1 } from "./9.5-process-payroll/9.5.1-report-time/element.ts";
import { e9_5_1_1 } from "./9.5-process-payroll/9.5.1-report-time/9.5.1.1-establish-policies-and-procedures/element.ts";
import { e9_5_1_2 } from "./9.5-process-payroll/9.5.1-report-time/9.5.1.2-collect-and-record-employee-time-worked/element.ts";
import { e9_5_1_3 } from "./9.5-process-payroll/9.5.1-report-time/9.5.1.3-analyze-and-report-paid-and-unpaid-leave/element.ts";
import { e9_5_1_4 } from "./9.5-process-payroll/9.5.1-report-time/9.5.1.4-monitor-regular-overtime-and-other-hours/element.ts";
import { e9_5_1_5 } from "./9.5-process-payroll/9.5.1-report-time/9.5.1.5-analyze-and-report-employee-utilization/element.ts";
import { e9_5_2 } from "./9.5-process-payroll/9.5.2-manage-pay/element.ts";
import { e9_5_2_1 } from "./9.5-process-payroll/9.5.2-manage-pay/9.5.2.1-enter-employee-time-worked-into-payroll-system/element.ts";
import { e9_5_2_2 } from "./9.5-process-payroll/9.5.2-manage-pay/9.5.2.2-maintain-and-administer-employee-earnings-information/element.ts";
import { e9_5_2_3 } from "./9.5-process-payroll/9.5.2-manage-pay/9.5.2.3-maintain-and-administer-applicable-deductions/element.ts";
import { e9_5_2_4 } from "./9.5-process-payroll/9.5.2-manage-pay/9.5.2.4-monitor-changes-in-tax-status-of-employees/element.ts";
import { e9_5_2_5 } from "./9.5-process-payroll/9.5.2-manage-pay/9.5.2.5-process-and-distribute-payments/element.ts";
import { e9_5_2_6 } from "./9.5-process-payroll/9.5.2-manage-pay/9.5.2.6-process-and-distribute-manual-checks/element.ts";
import { e9_5_2_7 } from "./9.5-process-payroll/9.5.2-manage-pay/9.5.2.7-process-period-end-adjustments/element.ts";
import { e9_5_2_8 } from "./9.5-process-payroll/9.5.2-manage-pay/9.5.2.8-respond-to-employee-payroll-inquiries/element.ts";
import { e9_5_3 } from "./9.5-process-payroll/9.5.3-manage-and-process-payroll-taxes/element.ts";
import { e9_5_3_1 } from "./9.5-process-payroll/9.5.3-manage-and-process-payroll-taxes/9.5.3.1-develop-tax-plan/element.ts";
import { e9_5_3_2 } from "./9.5-process-payroll/9.5.3-manage-and-process-payroll-taxes/9.5.3.2-manage-tax-plan/element.ts";
import { e9_5_3_3 } from "./9.5-process-payroll/9.5.3-manage-and-process-payroll-taxes/9.5.3.3-calculate-and-pay-applicable-payroll-taxes/element.ts";
import { e9_5_3_4 } from "./9.5-process-payroll/9.5.3-manage-and-process-payroll-taxes/9.5.3.4-produce-and-distribute-employee-annual-tax-statements/element.ts";
import { e9_5_3_5 } from "./9.5-process-payroll/9.5.3-manage-and-process-payroll-taxes/9.5.3.5-file-regulatory-payroll-tax-forms/element.ts";
import { e9_6 } from "./9.6-process-accounts-payable-and-expense-reimbursements/element.ts";
import { e9_6_1 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/element.ts";
import { e9_6_1_1 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.1-verify-ap-pay-file-with-purchase-order-vendor-master-file/element.ts";
import { e9_6_1_2 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.2-maintain-manage-electronic-commerce/element.ts";
import { e9_6_1_3 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.3-audit-invoices-and-key-data-in-ap-system/element.ts";
import { e9_6_1_4 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.4-approve-payments/element.ts";
import { e9_6_1_5 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.5-process-financial-accruals-and-reversals/element.ts";
import { e9_6_1_6 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.6-process-payables-taxes/element.ts";
import { e9_6_1_7 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.7-research-resolve-payable-exceptions/element.ts";
import { e9_6_1_8 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.8-process-payments/element.ts";
import { e9_6_1_9 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.9-respond-to-ap-inquiries/element.ts";
import { e9_6_1_10 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.10-retain-records/element.ts";
import { e9_6_1_11 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.1-process-accounts-payable-ap/9.6.1.11-adjust-accounting-records/element.ts";
import { e9_6_2 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.2-process-expense-reimbursements/element.ts";
import { e9_6_2_1 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.2-process-expense-reimbursements/9.6.2.1-establish-and-communicate-expense-reimbursement-policies-and-approval-limits/element.ts";
import { e9_6_2_2 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.2-process-expense-reimbursements/9.6.2.2-capture-and-report-relevant-tax-data/element.ts";
import { e9_6_2_3 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.2-process-expense-reimbursements/9.6.2.3-approve-reimbursements-and-advances/element.ts";
import { e9_6_2_4 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.2-process-expense-reimbursements/9.6.2.4-process-reimbursements-and-advances/element.ts";
import { e9_6_2_5 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.2-process-expense-reimbursements/9.6.2.5-manage-personnel-accounts/element.ts";
import { e9_6_3 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.3-manage-corporate-credit-cards/element.ts";
import { e9_6_3_1 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.3-manage-corporate-credit-cards/9.6.3.1-establish-corporate-credit-card-policies-and-approval-limits/element.ts";
import { e9_6_3_2 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.3-manage-corporate-credit-cards/9.6.3.2-process-corporate-credit-card-requests/element.ts";
import { e9_6_3_3 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.3-manage-corporate-credit-cards/9.6.3.3-order-corporate-credit-cards/element.ts";
import { e9_6_3_4 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.3-manage-corporate-credit-cards/9.6.3.4-manage-corporate-credit-card-accounts/element.ts";
import { e9_6_3_5 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.3-manage-corporate-credit-cards/9.6.3.5-approve-change-credit-limits/element.ts";
import { e9_6_3_6 } from "./9.6-process-accounts-payable-and-expense-reimbursements/9.6.3-manage-corporate-credit-cards/9.6.3.6-cancel-deactivate-credit-card/element.ts";
import { e9_7 } from "./9.7-manage-treasury-operations/element.ts";
import { e9_7_1 } from "./9.7-manage-treasury-operations/9.7.1-manage-treasury-policies-and-procedures/element.ts";
import { e9_7_1_1 } from "./9.7-manage-treasury-operations/9.7.1-manage-treasury-policies-and-procedures/9.7.1.1-establish-scope-and-governance-of-treasury-operations/element.ts";
import { e9_7_1_2 } from "./9.7-manage-treasury-operations/9.7.1-manage-treasury-policies-and-procedures/9.7.1.2-establish-and-publish-treasury-policies/element.ts";
import { e9_7_1_3 } from "./9.7-manage-treasury-operations/9.7.1-manage-treasury-policies-and-procedures/9.7.1.3-develop-treasury-procedures/element.ts";
import { e9_7_1_4 } from "./9.7-manage-treasury-operations/9.7.1-manage-treasury-policies-and-procedures/9.7.1.4-monitor-treasury-procedures/element.ts";
import { e9_7_1_5 } from "./9.7-manage-treasury-operations/9.7.1-manage-treasury-policies-and-procedures/9.7.1.5-audit-treasury-procedures/element.ts";
import { e9_7_1_6 } from "./9.7-manage-treasury-operations/9.7.1-manage-treasury-policies-and-procedures/9.7.1.6-revise-treasury-procedures/element.ts";
import { e9_7_1_7 } from "./9.7-manage-treasury-operations/9.7.1-manage-treasury-policies-and-procedures/9.7.1.7-develop-and-confirm-internal-controls-for-treasury/element.ts";
import { e9_7_1_8 } from "./9.7-manage-treasury-operations/9.7.1-manage-treasury-policies-and-procedures/9.7.1.8-define-treasury-security-requirements/element.ts";
import { e9_7_2 } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/element.ts";
import { e9_7_2_1 } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/9.7.2.1-manage-and-reconcile-cash-positions/element.ts";
import { e9_7_2_2 } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/9.7.2.2-manage-cash-equivalents/element.ts";
import { e9_7_2_3 } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/9.7.2.3-process-and-oversee-electronic-fund-transfers-efts/element.ts";
import { e9_7_2_4 } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/9.7.2.4-develop-cash-flow-forecasts/element.ts";
import { e9_7_2_5 } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/9.7.2.5-manage-cash-flows/element.ts";
import { e9_7_2_6 } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/9.7.2.6-produce-cash-management-accounting-transactions-and-reports/element.ts";
import { e9_7_2_7 } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/9.7.2.7-manage-and-oversee-banking-relationships/element.ts";
import { e9_7_2_8 } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/9.7.2.8-analyze-negotiate-resolve-and-confirm-bank-fees/element.ts";
import { e9_7_3 } from "./9.7-manage-treasury-operations/9.7.3-manage-in-house-bank-accounts/element.ts";
import { e9_7_3_1 } from "./9.7-manage-treasury-operations/9.7.3-manage-in-house-bank-accounts/9.7.3.1-manage-in-house-bank-accounts-for-subsidiaries/element.ts";
import { e9_7_3_2 } from "./9.7-manage-treasury-operations/9.7.3-manage-in-house-bank-accounts/9.7.3.2-manage-and-facilitate-inter-company-borrowing-transactions/element.ts";
import { e9_7_3_3 } from "./9.7-manage-treasury-operations/9.7.3-manage-in-house-bank-accounts/9.7.3.3-manage-centralized-outgoing-payments-on-behalf-of-subsidiaries/element.ts";
import { e9_7_3_4 } from "./9.7-manage-treasury-operations/9.7.3-manage-in-house-bank-accounts/9.7.3.4-manage-central-incoming-payments-on-behalf-of-subsidiaries/element.ts";
import { e9_7_3_5 } from "./9.7-manage-treasury-operations/9.7.3-manage-in-house-bank-accounts/9.7.3.5-manage-internal-payments-and-netting-transactions/element.ts";
import { e9_7_3_6 } from "./9.7-manage-treasury-operations/9.7.3-manage-in-house-bank-accounts/9.7.3.6-calculate-interest-and-fees-for-in-house-bank-accounts/element.ts";
import { e9_7_3_7 } from "./9.7-manage-treasury-operations/9.7.3-manage-in-house-bank-accounts/9.7.3.7-provide-account-statements-for-in-house-bank-accounts/element.ts";
import { e9_7_4 } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/element.ts";
import { e9_7_4_1 } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/9.7.4.1-establish-investment-policy/element.ts";
import { e9_7_4_2 } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/9.7.4.2-manage-financial-intermediary-relationships/element.ts";
import { e9_7_4_3 } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/9.7.4.3-manage-liquidity/element.ts";
import { e9_7_4_4 } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/9.7.4.4-manage-issuer-exposure/element.ts";
import { e9_7_4_5 } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/9.7.4.5-process-and-oversee-debt-and-investment-transactions/element.ts";
import { e9_7_4_6 } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/9.7.4.6-process-and-oversee-foreign-currency-transactions/element.ts";
import { e9_7_4_7 } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/9.7.4.7-produce-debt-and-investment-accounting-transaction-reports/element.ts";
import { e9_7_4_8 } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/9.7.4.8-process-and-oversee-interest-rate-transactions/element.ts";
import { e9_7_5 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/element.ts";
import { e9_7_5_1 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.1-develop-risk-management-hedging-strategy/element.ts";
import { e9_7_5_2 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.2-manage-interest-rate-risk/element.ts";
import { e9_7_5_2_1 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.2-manage-interest-rate-risk/9.7.5.2.1-manage-interest-rate-market-data/element.ts";
import { e9_7_5_2_2 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.2-manage-interest-rate-risk/9.7.5.2.2-determine-interest-rate-exposure-for-all-markets/element.ts";
import { e9_7_5_2_3 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.2-manage-interest-rate-risk/9.7.5.2.3-determine-interest-rate-hedge-requirements-in-accordance-with-risk-policy/element.ts";
import { e9_7_5_2_4 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.2-manage-interest-rate-risk/9.7.5.2.4-execute-interest-rate-trades/element.ts";
import { e9_7_5_3 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.3-manage-foreign-exchange-risk/element.ts";
import { e9_7_5_3_1 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.3-manage-foreign-exchange-risk/9.7.5.3.1-manage-foreign-exchange-market-data/element.ts";
import { e9_7_5_3_2 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.3-manage-foreign-exchange-risk/9.7.5.3.2-determine-foreign-exchange-exposure-for-all-currencies/element.ts";
import { e9_7_5_3_3 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.3-manage-foreign-exchange-risk/9.7.5.3.3-determine-foreign-exchange-hedge-requirements-in-accordance-with-risk-policy/element.ts";
import { e9_7_5_3_4 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.3-manage-foreign-exchange-risk/9.7.5.3.4-execute-foreign-exchange-trades/element.ts";
import { e9_7_5_3_5 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.3-manage-foreign-exchange-risk/9.7.5.3.5-manage-foreign-exchange-balance-sheet-risk/element.ts";
import { e9_7_5_4 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.4-manage-exposure-risk/element.ts";
import { e9_7_5_4_1 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.4-manage-exposure-risk/9.7.5.4.1-determine-current-customer-exposures-and-limit-exceptions/element.ts";
import { e9_7_5_4_2 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.4-manage-exposure-risk/9.7.5.4.2-resolve-customer-exposure-limit-violations/element.ts";
import { e9_7_5_4_3 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.4-manage-exposure-risk/9.7.5.4.3-manage-customer-collateral/element.ts";
import { e9_7_5_4_4 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.4-manage-exposure-risk/9.7.5.4.4-perform-annual-customer-credit-reviews/element.ts";
import { e9_7_5_5 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.5-execute-hedging-transactions/element.ts";
import { e9_7_5_5_1 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.5-execute-hedging-transactions/9.7.5.5.1-measure-physical-positions/element.ts";
import { e9_7_5_5_2 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.5-execute-hedging-transactions/9.7.5.5.2-establish-hedges/element.ts";
import { e9_7_5_5_3 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.5-execute-hedging-transactions/9.7.5.5.3-unwind-hedges/element.ts";
import { e9_7_5_5_4 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.5-execute-hedging-transactions/9.7.5.5.4-evaluate-and-refine-hedging-positions/element.ts";
import { e9_7_5_5_5 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.5-execute-hedging-transactions/9.7.5.5.5-monitor-credit/element.ts";
import { e9_7_5_6 } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.6-produce-hedge-accounting-transactions-and-reports/element.ts";
import { e9_7_6 } from "./9.7-manage-treasury-operations/9.7.6-manage-financial-fraud-dispute-cases/element.ts";
import { e9_8 } from "./9.8-manage-internal-controls/element.ts";
import { e9_8_1 } from "./9.8-manage-internal-controls/9.8.1-establish-internal-controls-policies-and-procedures/element.ts";
import { e9_8_1_1 } from "./9.8-manage-internal-controls/9.8.1-establish-internal-controls-policies-and-procedures/9.8.1.1-establish-board-of-directors-and-audit-committee/element.ts";
import { e9_8_1_2 } from "./9.8-manage-internal-controls/9.8.1-establish-internal-controls-policies-and-procedures/9.8.1.2-define-and-communicate-code-of-ethics/element.ts";
import { e9_8_1_3 } from "./9.8-manage-internal-controls/9.8.1-establish-internal-controls-policies-and-procedures/9.8.1.3-assign-roles-and-responsibility-for-internal-controls/element.ts";
import { e9_8_1_4 } from "./9.8-manage-internal-controls/9.8.1-establish-internal-controls-policies-and-procedures/9.8.1.4-define-business-process-objectives-and-risks/element.ts";
import { e9_8_1_5 } from "./9.8-manage-internal-controls/9.8.1-establish-internal-controls-policies-and-procedures/9.8.1.5-define-entity-unit-risk-tolerances/element.ts";
import { e9_8_2 } from "./9.8-manage-internal-controls/9.8.2-operate-controls-and-monitor-compliance-with-internal-controls-policies-and-procedures/element.ts";
import { e9_8_2_1 } from "./9.8-manage-internal-controls/9.8.2-operate-controls-and-monitor-compliance-with-internal-controls-policies-and-procedures/9.8.2.1-monitor-control-effectiveness/element.ts";
import { e9_8_2_2 } from "./9.8-manage-internal-controls/9.8.2-operate-controls-and-monitor-compliance-with-internal-controls-policies-and-procedures/9.8.2.2-remediate-control-deficiencies/element.ts";
import { e9_8_3 } from "./9.8-manage-internal-controls/9.8.3-report-on-internal-controls-compliance/element.ts";
import { e9_8_3_1 } from "./9.8-manage-internal-controls/9.8.3-report-on-internal-controls-compliance/9.8.3.1-report-to-external-auditors/element.ts";
import { e9_8_3_2 } from "./9.8-manage-internal-controls/9.8.3-report-on-internal-controls-compliance/9.8.3.2-report-to-regulators-share-debt-holders-securities-exchanges-etc/element.ts";
import { e9_8_3_3 } from "./9.8-manage-internal-controls/9.8.3-report-on-internal-controls-compliance/9.8.3.3-report-to-third-parties/element.ts";
import { e9_8_3_4 } from "./9.8-manage-internal-controls/9.8.3-report-on-internal-controls-compliance/9.8.3.4-report-to-internal-management/element.ts";
import { e9_9 } from "./9.9-manage-taxes/element.ts";
import { e9_9_1 } from "./9.9-manage-taxes/9.9.1-develop-tax-strategy-and-plan/element.ts";
import { e9_9_1_1 } from "./9.9-manage-taxes/9.9.1-develop-tax-strategy-and-plan/9.9.1.1-develop-foreign-national-state-and-local-tax-strategy/element.ts";
import { e9_9_1_2 } from "./9.9-manage-taxes/9.9.1-develop-tax-strategy-and-plan/9.9.1.2-consolidate-and-optimize-total-tax-plan/element.ts";
import { e9_9_1_3 } from "./9.9-manage-taxes/9.9.1-develop-tax-strategy-and-plan/9.9.1.3-maintain-tax-master-data/element.ts";
import { e9_9_2 } from "./9.9-manage-taxes/9.9.2-process-taxes/element.ts";
import { e9_9_2_1 } from "./9.9-manage-taxes/9.9.2-process-taxes/9.9.2.1-perform-tax-planning-strategy/element.ts";
import { e9_9_2_2 } from "./9.9-manage-taxes/9.9.2-process-taxes/9.9.2.2-prepare-tax-returns/element.ts";
import { e9_9_2_3 } from "./9.9-manage-taxes/9.9.2-process-taxes/9.9.2.3-prepare-foreign-taxes/element.ts";
import { e9_9_2_4 } from "./9.9-manage-taxes/9.9.2-process-taxes/9.9.2.4-calculate-deferred-taxes/element.ts";
import { e9_9_2_5 } from "./9.9-manage-taxes/9.9.2-process-taxes/9.9.2.5-account-for-taxes/element.ts";
import { e9_9_2_6 } from "./9.9-manage-taxes/9.9.2-process-taxes/9.9.2.6-monitor-tax-compliance/element.ts";
import { e9_9_2_7 } from "./9.9-manage-taxes/9.9.2-process-taxes/9.9.2.7-address-tax-inquiries/element.ts";
import { e9_10 } from "./9.10-manage-international-funds-consolidation/element.ts";
import { e9_10_1 } from "./9.10-manage-international-funds-consolidation/9.10.1-monitor-international-rates/element.ts";
import { e9_10_2 } from "./9.10-manage-international-funds-consolidation/9.10.2-manage-transactions/element.ts";
import { e9_10_3 } from "./9.10-manage-international-funds-consolidation/9.10.3-monitor-currency-exposure-hedge-currency/element.ts";
import { e9_10_4 } from "./9.10-manage-international-funds-consolidation/9.10.4-report-results/element.ts";
import { e9_11 } from "./9.11-perform-global-trade-services/element.ts";
import { e9_11_1 } from "./9.11-perform-global-trade-services/9.11.1-screen-sanctioned-party-list/element.ts";
import { e9_11_2 } from "./9.11-perform-global-trade-services/9.11.2-control-exports-and-imports/element.ts";
import { e9_11_3 } from "./9.11-perform-global-trade-services/9.11.3-classify-products/element.ts";
import { e9_11_4 } from "./9.11-perform-global-trade-services/9.11.4-perform-currency-conversion/element.ts";
import { e9_11_5 } from "./9.11-perform-global-trade-services/9.11.5-calculate-duty/element.ts";
import { e9_11_6 } from "./9.11-perform-global-trade-services/9.11.6-communicate-with-customs/element.ts";
import { e9_11_7 } from "./9.11-perform-global-trade-services/9.11.7-document-trade/element.ts";
import { e9_11_8 } from "./9.11-perform-global-trade-services/9.11.8-process-trade-preferences/element.ts";
import { e9_11_9 } from "./9.11-perform-global-trade-services/9.11.9-handle-restitution/element.ts";
import { e9_11_10 } from "./9.11-perform-global-trade-services/9.11.10-prepare-letter-of-credit/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e9,
  e9_1,
  e9_1_1,
  e9_1_2,
  e9_1_2_1,
  e9_1_2_2,
  e9_1_2_3,
  e9_1_2_4,
  e9_1_2_5,
  e9_1_3,
  e9_1_3_1,
  e9_1_3_2,
  e9_1_3_3,
  e9_1_3_4,
  e9_1_3_5,
  e9_1_3_6,
  e9_1_4,
  e9_1_4_1,
  e9_1_4_2,
  e9_1_4_3,
  e9_1_4_4,
  e9_1_5,
  e9_1_5_1,
  e9_1_5_2,
  e9_1_5_3,
  e9_1_5_4,
  e9_1_5_5,
  e9_1_5_6,
  e9_1_5_7,
  e9_2,
  e9_2_1,
  e9_2_1_1,
  e9_2_1_2,
  e9_2_1_3,
  e9_2_1_4,
  e9_2_1_5,
  e9_2_1_6,
  e9_2_1_7,
  e9_2_2,
  e9_2_2_1,
  e9_2_2_2,
  e9_2_2_3,
  e9_2_2_4,
  e9_2_2_5,
  e9_2_3,
  e9_2_3_1,
  e9_2_3_2,
  e9_2_3_3,
  e9_2_3_4,
  e9_2_3_5,
  e9_2_4,
  e9_2_4_1,
  e9_2_4_2,
  e9_2_4_3,
  e9_2_4_4,
  e9_2_4_5,
  e9_2_4_6,
  e9_2_4_7,
  e9_2_5,
  e9_2_5_1,
  e9_2_5_2,
  e9_2_5_3,
  e9_2_5_4,
  e9_2_5_5,
  e9_2_5_6,
  e9_3,
  e9_3_1,
  e9_3_1_1,
  e9_3_1_2,
  e9_3_1_3,
  e9_3_1_4,
  e9_3_1_5,
  e9_3_2,
  e9_3_2_1,
  e9_3_2_2,
  e9_3_2_3,
  e9_3_2_4,
  e9_3_2_5,
  e9_3_2_6,
  e9_3_2_7,
  e9_3_2_8,
  e9_3_2_9,
  e9_3_3,
  e9_3_3_1,
  e9_3_3_2,
  e9_3_3_3,
  e9_3_3_4,
  e9_3_3_5,
  e9_3_3_6,
  e9_3_3_7,
  e9_3_3_8,
  e9_3_3_9,
  e9_3_4,
  e9_3_4_1,
  e9_3_4_2,
  e9_3_4_3,
  e9_3_4_4,
  e9_3_4_5,
  e9_3_4_6,
  e9_3_4_7,
  e9_3_4_8,
  e9_4,
  e9_4_1,
  e9_4_1_1,
  e9_4_1_2,
  e9_4_1_3,
  e9_4_1_4,
  e9_4_2,
  e9_4_2_1,
  e9_4_2_2,
  e9_4_2_3,
  e9_4_2_4,
  e9_4_2_5,
  e9_5,
  e9_5_1,
  e9_5_1_1,
  e9_5_1_2,
  e9_5_1_3,
  e9_5_1_4,
  e9_5_1_5,
  e9_5_2,
  e9_5_2_1,
  e9_5_2_2,
  e9_5_2_3,
  e9_5_2_4,
  e9_5_2_5,
  e9_5_2_6,
  e9_5_2_7,
  e9_5_2_8,
  e9_5_3,
  e9_5_3_1,
  e9_5_3_2,
  e9_5_3_3,
  e9_5_3_4,
  e9_5_3_5,
  e9_6,
  e9_6_1,
  e9_6_1_1,
  e9_6_1_2,
  e9_6_1_3,
  e9_6_1_4,
  e9_6_1_5,
  e9_6_1_6,
  e9_6_1_7,
  e9_6_1_8,
  e9_6_1_9,
  e9_6_1_10,
  e9_6_1_11,
  e9_6_2,
  e9_6_2_1,
  e9_6_2_2,
  e9_6_2_3,
  e9_6_2_4,
  e9_6_2_5,
  e9_6_3,
  e9_6_3_1,
  e9_6_3_2,
  e9_6_3_3,
  e9_6_3_4,
  e9_6_3_5,
  e9_6_3_6,
  e9_7,
  e9_7_1,
  e9_7_1_1,
  e9_7_1_2,
  e9_7_1_3,
  e9_7_1_4,
  e9_7_1_5,
  e9_7_1_6,
  e9_7_1_7,
  e9_7_1_8,
  e9_7_2,
  e9_7_2_1,
  e9_7_2_2,
  e9_7_2_3,
  e9_7_2_4,
  e9_7_2_5,
  e9_7_2_6,
  e9_7_2_7,
  e9_7_2_8,
  e9_7_3,
  e9_7_3_1,
  e9_7_3_2,
  e9_7_3_3,
  e9_7_3_4,
  e9_7_3_5,
  e9_7_3_6,
  e9_7_3_7,
  e9_7_4,
  e9_7_4_1,
  e9_7_4_2,
  e9_7_4_3,
  e9_7_4_4,
  e9_7_4_5,
  e9_7_4_6,
  e9_7_4_7,
  e9_7_4_8,
  e9_7_5,
  e9_7_5_1,
  e9_7_5_2,
  e9_7_5_2_1,
  e9_7_5_2_2,
  e9_7_5_2_3,
  e9_7_5_2_4,
  e9_7_5_3,
  e9_7_5_3_1,
  e9_7_5_3_2,
  e9_7_5_3_3,
  e9_7_5_3_4,
  e9_7_5_3_5,
  e9_7_5_4,
  e9_7_5_4_1,
  e9_7_5_4_2,
  e9_7_5_4_3,
  e9_7_5_4_4,
  e9_7_5_5,
  e9_7_5_5_1,
  e9_7_5_5_2,
  e9_7_5_5_3,
  e9_7_5_5_4,
  e9_7_5_5_5,
  e9_7_5_6,
  e9_7_6,
  e9_8,
  e9_8_1,
  e9_8_1_1,
  e9_8_1_2,
  e9_8_1_3,
  e9_8_1_4,
  e9_8_1_5,
  e9_8_2,
  e9_8_2_1,
  e9_8_2_2,
  e9_8_3,
  e9_8_3_1,
  e9_8_3_2,
  e9_8_3_3,
  e9_8_3_4,
  e9_9,
  e9_9_1,
  e9_9_1_1,
  e9_9_1_2,
  e9_9_1_3,
  e9_9_2,
  e9_9_2_1,
  e9_9_2_2,
  e9_9_2_3,
  e9_9_2_4,
  e9_9_2_5,
  e9_9_2_6,
  e9_9_2_7,
  e9_10,
  e9_10_1,
  e9_10_2,
  e9_10_3,
  e9_10_4,
  e9_11,
  e9_11_1,
  e9_11_2,
  e9_11_3,
  e9_11_4,
  e9_11_5,
  e9_11_6,
  e9_11_7,
  e9_11_8,
  e9_11_9,
  e9_11_10,
];
