// Every hand-written rule of risk and compliance, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { reportEnterpriseRiskRule } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.5-prepare-and-report-enterprise-risk-to-executive-management-and-board/report-enterprise-risk.ts";
import { reportEnterpriseRiskCheckCitationsRule } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/owes-a-risk-report.ts";
import { coordinateFunctionRiskRule } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.7-coordinate-business-unit-and-functional-risk-management-activities/risk-to-coordinate.ts";
import { followTheRiskProcessTestRule } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/risk-outside-the-register.ts";
import { followTheRiskProcessRule } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/risk-process-followed.ts";
import { complianceReportsRule } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.8-compile-and-communicate-internal-and-regulatory-compliance-reports/report-is-owed.ts";
import { planTheNoticesRule } from "./11.4-manage-business-resiliency/11.4.2-perform-continuous-business-operations-planning/someone-to-tell.ts";
import { askEntityRule } from "./entity-or-validation.ts";
import { findDueRule } from "./find-due.ts";
import { draftRisksRule } from "./risks-worth-drafting.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  reportEnterpriseRiskRule,
  reportEnterpriseRiskCheckCitationsRule,
  coordinateFunctionRiskRule,
  followTheRiskProcessRule,
  followTheRiskProcessTestRule,
  complianceReportsRule,
  planTheNoticesRule,
  askEntityRule,
  draftRisksRule,
  findDueRule,
];
