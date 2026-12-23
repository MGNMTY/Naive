// Every hand-written rule of supply chain, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { manageCollaborativeReplenishmentPlanningRule } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.6-manage-collaborative-replenishment-planning/manage-collaborative-replenishment-planning.ts";
import { planForPreventiveMaintenanceRule } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.5-plan-for-preventive-maintenance/plan-for-preventive-maintenance.ts";
import { requestUnplannedMaintenanceRule } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.6-request-unplanned-maintenance/request-unplanned-maintenance.ts";
import { requestUnplannedMaintenanceCheckCitationsRule } from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/build-equipment-failed.ts";
import { reportMaintenanceIssuesRule } from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.3-report-maintenance-issues/report-maintenance-issues.ts";
import { trackThirdPartyLogisticsStorageAndShippingPerformanceRule } from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.6-track-third-party-logistics-storage-and-shipping-performance/track-third-party-logistics-storage-and-shipping-performance.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  manageCollaborativeReplenishmentPlanningRule,
  planForPreventiveMaintenanceRule,
  requestUnplannedMaintenanceRule,
  requestUnplannedMaintenanceCheckCitationsRule,
  reportMaintenanceIssuesRule,
  trackThirdPartyLogisticsStorageAndShippingPerformanceRule,
];
