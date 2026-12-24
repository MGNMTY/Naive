// Every hand-written rule of finance, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { assetUtilizationRule } from "./9.1-perform-planning-and-management-accounting/9.1.4-perform-cost-management/9.1.4.4-manage-asset-resource-deployment-and-utilization/asset-utilization.ts";
import { recordTheRatesRule } from "./9.10-manage-international-funds-consolidation/9.10.1-monitor-international-rates/record-the-rates.ts";
import { measureTheExposureRule } from "./9.10-manage-international-funds-consolidation/9.10.3-monitor-currency-exposure-hedge-currency/measure-the-exposure.ts";
import { assetMasterDataRule } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.2-maintain-fixed-asset-master-data-files/asset-master-data.ts";
import { depreciationRule } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.6-calculate-and-record-depreciation-expense/asset-in-use-with-useful-life.ts";
import { trackAssetsRule } from "./9.3-perform-general-accounting-and-reporting/9.3.3-perform-fixed-asset-accounting/9.3.3.8-track-fixed-assets-including-physical-inventory/asset-held-by-another.ts";
import { boardStatementsRule } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.5-prepare-statements-for-board-review/has-a-board.ts";
import { filingsAndShareholderReportsRule } from "./9.3-perform-general-accounting-and-reporting/9.3.4-perform-financial-reporting/9.3.4.6-produce-quarterly-annual-filings-and-shareholder-reports/outside-holders-or-a-filing.ts";
import { foreignCurrencyRule } from "./9.7-manage-treasury-operations/9.7.4-manage-debt-and-investment/9.7.4.6-process-and-oversee-foreign-currency-transactions/foreign-currency.ts";
import { foreignExchangeRiskRule } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.3-manage-foreign-exchange-risk/foreign-exchange-risk.ts";
import { monitorTaxComplianceRule } from "./9.9-manage-taxes/9.9.2-process-taxes/9.9.2.6-monitor-tax-compliance/monitor-tax-compliance.ts";
import { askSpendRule } from "./beachhead-or-recurring-spend.ts";
import { draftBudgetRule } from "./beachhead-or-something-to-plan.ts";
import { summarizeRule, summarizeCheckCitationsRule } from "./beachhead-or-something-to-summarize.ts";
import { askAccountsRule } from "./has-an-account.ts";
import { askOwnershipRule } from "./ownership-is-shared.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  assetUtilizationRule,
  recordTheRatesRule,
  measureTheExposureRule,
  assetMasterDataRule,
  depreciationRule,
  trackAssetsRule,
  boardStatementsRule,
  filingsAndShareholderReportsRule,
  foreignCurrencyRule,
  foreignExchangeRiskRule,
  monitorTaxComplianceRule,
  askAccountsRule,
  askSpendRule,
  askOwnershipRule,
  draftBudgetRule,
  summarizeRule,
  summarizeCheckCitationsRule,
];
