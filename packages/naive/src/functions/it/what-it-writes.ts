// Every specification of what an IT activity that writes no record today is to write, one list per process (./writing.ts).
import type { ProcessWriting } from "./writing.ts";
import { writing as w8_1_1 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.1-understand-it-customer-needs/what-it-writes.ts";
import { writing as w8_1_2 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.2-identify-it-customer-transformation-needs/what-it-writes.ts";
import { writing as w8_1_3 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.3-plan-and-communicate-it-services/what-it-writes.ts";
import { writing as w8_1_4 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/what-it-writes.ts";
import { writing as w8_1_5 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.5-develop-and-manage-it-service-levels/what-it-writes.ts";
import { writing as w8_1_6 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.6-manage-it-customer-relationships/what-it-writes.ts";
import { writing as w8_1_7 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.7-analyze-service-performance/what-it-writes.ts";
import { writing as w8_2_1 } from "./8.2-develop-and-manage-it-business-strategy/8.2.1-define-business-technology-and-governance-strategy/what-it-writes.ts";
import { writing as w8_2_2 } from "./8.2-develop-and-manage-it-business-strategy/8.2.2-manage-it-portfolio-strategy/what-it-writes.ts";
import { writing as w8_2_3 } from "./8.2-develop-and-manage-it-business-strategy/8.2.3-define-and-maintain-enterprise-architecture/what-it-writes.ts";
import { writing as w8_2_4 } from "./8.2-develop-and-manage-it-business-strategy/8.2.4-define-it-service-management-strategy/what-it-writes.ts";
import { writing as w8_2_5 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/what-it-writes.ts";
import { writing as w8_2_6 } from "./8.2-develop-and-manage-it-business-strategy/8.2.6-manage-it-value-portfolio/what-it-writes.ts";
import { writing as w8_2_7 } from "./8.2-develop-and-manage-it-business-strategy/8.2.7-define-and-manage-technology-innovation/what-it-writes.ts";
import { writing as w8_3_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/what-it-writes.ts";
import { writing as w8_3_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.2-develop-it-resilience-strategy/what-it-writes.ts";
import { writing as w8_3_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/what-it-writes.ts";
import { writing as w8_3_4 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.4-plan-and-manage-it-continuity/what-it-writes.ts";
import { writing as w8_3_5 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.5-develop-and-manage-it-security-privacy-and-data-protection/what-it-writes.ts";
import { writing as w8_3_6 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.6-conduct-and-analyze-it-compliance-assessments/what-it-writes.ts";
import { writing as w8_3_7 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.7-develop-and-execute-it-resilience-and-continuity-operations/what-it-writes.ts";
import { writing as w8_3_8 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/what-it-writes.ts";
import { writing as w8_4_1 } from "./8.4-manage-information/8.4.1-define-business-information-and-analytics-strategy/what-it-writes.ts";
import { writing as w8_4_2 } from "./8.4-manage-information/8.4.2-define-and-maintain-business-information-architecture/what-it-writes.ts";
import { writing as w8_4_3 } from "./8.4-manage-information/8.4.3-define-and-execute-business-information-lifecycle-planning-and-control/what-it-writes.ts";
import { writing as w8_4_4 } from "./8.4-manage-information/8.4.4-manage-business-information/what-it-writes.ts";
import { writing as w8_5_1 } from "./8.5-develop-and-manage-services-solutions/8.5.1-develop-service-solution-and-integration-strategy/what-it-writes.ts";
import { writing as w8_5_2 } from "./8.5-develop-and-manage-services-solutions/8.5.2-manage-service-solution-lifecycle-planning/what-it-writes.ts";
import { writing as w8_5_3 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/what-it-writes.ts";
import { writing as w8_5_4 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/what-it-writes.ts";
import { writing as w8_5_5 } from "./8.5-develop-and-manage-services-solutions/8.5.5-perform-service-solution-maintenance-and-testing/what-it-writes.ts";
import { writing as w8_6_1 } from "./8.6-deploy-services-solutions/8.6.1-develop-and-manage-service-solution-deployment-strategy/what-it-writes.ts";
import { writing as w8_6_2 } from "./8.6-deploy-services-solutions/8.6.2-plan-service-and-solution-implementation/what-it-writes.ts";
import { writing as w8_6_3 } from "./8.6-deploy-services-solutions/8.6.3-manage-change-deployment-control/what-it-writes.ts";
import { writing as w8_6_5 } from "./8.6-deploy-services-solutions/8.6.5-perform-service-and-solution-rollout/what-it-writes.ts";
import { writing as w8_7_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.1-define-and-establish-service-delivery-strategy/what-it-writes.ts";
import { writing as w8_7_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.2-define-and-develop-service-support-strategy/what-it-writes.ts";
import { writing as w8_7_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.3-plan-and-manage-service-delivery-control/what-it-writes.ts";
import { writing as w8_7_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.4-develop-and-manage-infrastructure-resource-planning/what-it-writes.ts";
import { writing as w8_7_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/what-it-writes.ts";
import { writing as w8_7_6 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/what-it-writes.ts";

export const WRITING: readonly ProcessWriting[] = [
  w8_1_1, w8_1_2, w8_1_3, w8_1_4, w8_1_5, w8_1_6, w8_1_7, w8_2_1, w8_2_2, w8_2_3, w8_2_4, w8_2_5, w8_2_6, w8_2_7, w8_3_1, w8_3_2, w8_3_3, w8_3_4, w8_3_5, w8_3_6, w8_3_7, w8_3_8, w8_4_1, w8_4_2, w8_4_3, w8_4_4, w8_5_1, w8_5_2, w8_5_3, w8_5_4, w8_5_5, w8_6_1, w8_6_2, w8_6_3, w8_6_5, w8_7_1, w8_7_2, w8_7_3, w8_7_4, w8_7_5, w8_7_6,
];
