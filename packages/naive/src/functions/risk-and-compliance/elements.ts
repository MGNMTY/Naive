// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e11 } from "./element.ts";
import { e11_1 } from "./11.1-manage-enterprise-risk/element.ts";
import { e11_1_1 } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/element.ts";
import { e11_1_1_1 } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.1-determine-risk-tolerance-for-organization/element.ts";
import { e11_1_1_2 } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.2-develop-and-maintain-enterprise-risk-policies-and-procedures/element.ts";
import { e11_1_1_3 } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.3-identify-and-implement-enterprise-risk-management-tools/element.ts";
import { e11_1_1_4 } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.4-coordinate-the-sharing-of-risk-knowledge-across-the-organization/element.ts";
import { e11_1_1_5 } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.5-prepare-and-report-enterprise-risk-to-executive-management-and-board/element.ts";
import { e11_1_2 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/element.ts";
import { e11_1_2_1 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.1-identify-enterprise-level-risks/element.ts";
import { e11_1_2_2 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.2-assess-risks-to-determine-which-to-mitigate/element.ts";
import { e11_1_2_3 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.3-develop-risk-mitigation-and-management-strategy-and-integrate-with-existing-performance-management-processes/element.ts";
import { e11_1_2_4 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.4-verify-business-unit-and-functional-risk-mitigation-plans-are-implemented/element.ts";
import { e11_1_2_5 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.5-ensure-risks-and-risk-mitigation-actions-are-monitored/element.ts";
import { e11_1_2_6 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.6-report-on-enterprise-risk-activities/element.ts";
import { e11_1_2_7 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.7-coordinate-business-unit-and-functional-risk-management-activities/element.ts";
import { e11_1_2_8 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/element.ts";
import { e11_1_2_9 } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.9-ensure-that-each-business-unit-function-follows-the-enterprise-risk-reporting-process/element.ts";
import { e11_1_3 } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/element.ts";
import { e11_1_3_1 } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.1-identify-risks/element.ts";
import { e11_1_3_2 } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.2-assess-risks-using-enterprise-risk-framework-policies-and-procedures/element.ts";
import { e11_1_3_3 } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.3-develop-mitigation-plans-for-risks/element.ts";
import { e11_1_3_3_1 } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.3-develop-mitigation-plans-for-risks/11.1.3.3.1-assess-adequacy-of-insurance-coverage/element.ts";
import { e11_1_3_4 } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.4-implement-mitigation-plans-for-risks/element.ts";
import { e11_1_3_5 } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.5-monitor-risks/element.ts";
import { e11_1_3_6 } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.6-analyze-risk-activities-and-update-plans/element.ts";
import { e11_1_3_7 } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.7-report-on-risk-activities/element.ts";
import { e11_2 } from "./11.2-manage-compliance/element.ts";
import { e11_2_1 } from "./11.2-manage-compliance/11.2.1-establish-compliance-framework-and-policies/element.ts";
import { e11_2_1_1 } from "./11.2-manage-compliance/11.2.1-establish-compliance-framework-and-policies/11.2.1.1-develop-enterprise-compliance-policies-and-procedures/element.ts";
import { e11_2_1_2 } from "./11.2-manage-compliance/11.2.1-establish-compliance-framework-and-policies/11.2.1.2-implement-enterprise-compliance-activities/element.ts";
import { e11_2_1_3 } from "./11.2-manage-compliance/11.2.1-establish-compliance-framework-and-policies/11.2.1.3-manage-internal-audits/element.ts";
import { e11_2_1_4 } from "./11.2-manage-compliance/11.2.1-establish-compliance-framework-and-policies/11.2.1.4-maintain-controls-related-technologies-and-tools/element.ts";
import { e11_2_2 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/element.ts";
import { e11_2_2_1 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.1-develop-regulatory-compliance-procedures/element.ts";
import { e11_2_2_2 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.2-identify-applicable-regulatory-requirements/element.ts";
import { e11_2_2_3 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.3-monitor-the-regulatory-environment-for-changing-or-emerging-regulations/element.ts";
import { e11_2_2_4 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.4-assess-current-compliance-position-and-identify-weaknesses-or-shortfalls-therein/element.ts";
import { e11_2_2_5 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.5-implement-missing-or-stronger-regulatory-compliance-controls-and-policies/element.ts";
import { e11_2_2_6 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.6-monitor-and-test-regulatory-compliance-position-and-existing-controls/element.ts";
import { e11_2_2_7 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.7-compile-and-communicate-compliance-scorecard-s/element.ts";
import { e11_2_2_8 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.8-compile-and-communicate-internal-and-regulatory-compliance-reports/element.ts";
import { e11_2_2_9 } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.9-maintain-relationships-with-regulators-as-appropriate/element.ts";
import { e11_3 } from "./11.3-manage-remediation-efforts/element.ts";
import { e11_3_1 } from "./11.3-manage-remediation-efforts/11.3.1-create-remediation-plans/element.ts";
import { e11_3_2 } from "./11.3-manage-remediation-efforts/11.3.2-contact-and-confer-with-experts/element.ts";
import { e11_3_3 } from "./11.3-manage-remediation-efforts/11.3.3-identify-dedicate-resources/element.ts";
import { e11_3_4 } from "./11.3-manage-remediation-efforts/11.3.4-investigate-legal-aspects/element.ts";
import { e11_3_5 } from "./11.3-manage-remediation-efforts/11.3.5-investigate-damage-cause/element.ts";
import { e11_3_6 } from "./11.3-manage-remediation-efforts/11.3.6-amend-or-create-policy/element.ts";
import { e11_4 } from "./11.4-manage-business-resiliency/element.ts";
import { e11_4_1 } from "./11.4-manage-business-resiliency/11.4.1-develop-the-business-resilience-strategy/element.ts";
import { e11_4_2 } from "./11.4-manage-business-resiliency/11.4.2-perform-continuous-business-operations-planning/element.ts";
import { e11_4_3 } from "./11.4-manage-business-resiliency/11.4.3-test-continuous-business-operations/element.ts";
import { e11_4_4 } from "./11.4-manage-business-resiliency/11.4.4-maintain-continuous-business-operations/element.ts";
import { e11_4_5 } from "./11.4-manage-business-resiliency/11.4.5-share-knowledge-of-specific-risks-across-other-parts-of-the-organization/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e11,
  e11_1,
  e11_1_1,
  e11_1_1_1,
  e11_1_1_2,
  e11_1_1_3,
  e11_1_1_4,
  e11_1_1_5,
  e11_1_2,
  e11_1_2_1,
  e11_1_2_2,
  e11_1_2_3,
  e11_1_2_4,
  e11_1_2_5,
  e11_1_2_6,
  e11_1_2_7,
  e11_1_2_8,
  e11_1_2_9,
  e11_1_3,
  e11_1_3_1,
  e11_1_3_2,
  e11_1_3_3,
  e11_1_3_3_1,
  e11_1_3_4,
  e11_1_3_5,
  e11_1_3_6,
  e11_1_3_7,
  e11_2,
  e11_2_1,
  e11_2_1_1,
  e11_2_1_2,
  e11_2_1_3,
  e11_2_1_4,
  e11_2_2,
  e11_2_2_1,
  e11_2_2_2,
  e11_2_2_3,
  e11_2_2_4,
  e11_2_2_5,
  e11_2_2_6,
  e11_2_2_7,
  e11_2_2_8,
  e11_2_2_9,
  e11_3,
  e11_3_1,
  e11_3_2,
  e11_3_3,
  e11_3_4,
  e11_3_5,
  e11_3_6,
  e11_4,
  e11_4_1,
  e11_4_2,
  e11_4_3,
  e11_4_4,
  e11_4_5,
];
