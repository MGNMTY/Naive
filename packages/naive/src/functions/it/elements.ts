// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e8 } from "./element.ts";
import { e8_1 } from "./8.1-develop-and-manage-it-customer-relationships/element.ts";
import { e8_1_1 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.1-understand-it-customer-needs/element.ts";
import { e8_1_1_1 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.1-understand-it-customer-needs/8.1.1.1-understand-it-customer-communities/element.ts";
import { e8_1_1_2 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.1-understand-it-customer-needs/8.1.1.2-assess-it-customer-operational-capabilities/element.ts";
import { e8_1_2 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.2-identify-it-customer-transformation-needs/element.ts";
import { e8_1_2_1 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.2-identify-it-customer-transformation-needs/8.1.2.1-understand-business-requirements-for-it-capabilities/element.ts";
import { e8_1_2_2 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.2-identify-it-customer-transformation-needs/8.1.2.2-understand-it-landscape/element.ts";
import { e8_1_2_3 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.2-identify-it-customer-transformation-needs/8.1.2.3-develop-it-visioning/element.ts";
import { e8_1_2_4 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.2-identify-it-customer-transformation-needs/8.1.2.4-outline-it-service-expectations/element.ts";
import { e8_1_3 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.3-plan-and-communicate-it-services/element.ts";
import { e8_1_3_1 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.3-plan-and-communicate-it-services/8.1.3.1-manage-it-customer-expectations/element.ts";
import { e8_1_3_2 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.3-plan-and-communicate-it-services/8.1.3.2-define-future-it-services/element.ts";
import { e8_1_3_3 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.3-plan-and-communicate-it-services/8.1.3.3-determine-it-performance-indicators/element.ts";
import { e8_1_3_4 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.3-plan-and-communicate-it-services/8.1.3.4-create-it-marketing-messages/element.ts";
import { e8_1_3_5 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.3-plan-and-communicate-it-services/8.1.3.5-create-it-service-marketing-plan/element.ts";
import { e8_1_4 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/element.ts";
import { e8_1_4_1 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/8.1.4.1-develop-it-transformation-plans/element.ts";
import { e8_1_4_2 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/8.1.4.2-collect-it-customer-requirements/element.ts";
import { e8_1_4_3 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/8.1.4.3-analyze-it-customer-requirements/element.ts";
import { e8_1_4_4 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/8.1.4.4-identify-and-prioritize-it-opportunities/element.ts";
import { e8_1_4_5 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/8.1.4.5-facilitate-solution-design-activities/element.ts";
import { e8_1_4_6 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/8.1.4.6-prioritize-it-outcomes/element.ts";
import { e8_1_4_7 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/8.1.4.7-develop-business-cases/element.ts";
import { e8_1_4_8 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/8.1.4.8-support-business-case/element.ts";
import { e8_1_4_9 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.4-provide-it-transformation-guidance/8.1.4.9-develop-transformation-roadmap/element.ts";
import { e8_1_5 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.5-develop-and-manage-it-service-levels/element.ts";
import { e8_1_5_1 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.5-develop-and-manage-it-service-levels/8.1.5.1-understand-it-service-requirements/element.ts";
import { e8_1_5_2 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.5-develop-and-manage-it-service-levels/8.1.5.2-forecast-it-service-demand/element.ts";
import { e8_1_5_3 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.5-develop-and-manage-it-service-levels/8.1.5.3-maintain-it-services-catalog/element.ts";
import { e8_1_5_4 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.5-develop-and-manage-it-service-levels/8.1.5.4-define-service-level-agreement/element.ts";
import { e8_1_5_5 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.5-develop-and-manage-it-service-levels/8.1.5.5-maintain-it-customer-contracts/element.ts";
import { e8_1_5_6 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.5-develop-and-manage-it-service-levels/8.1.5.6-negotiate-and-establish-service-level-agreements/element.ts";
import { e8_1_5_7 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.5-develop-and-manage-it-service-levels/8.1.5.7-develop-and-maintain-improvement-processes/element.ts";
import { e8_1_6 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.6-manage-it-customer-relationships/element.ts";
import { e8_1_6_1 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.6-manage-it-customer-relationships/8.1.6.1-establish-relationship-management-mechanisms/element.ts";
import { e8_1_6_2 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.6-manage-it-customer-relationships/8.1.6.2-understand-it-customer-strategy/element.ts";
import { e8_1_6_3 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.6-manage-it-customer-relationships/8.1.6.3-understand-it-customer-environment/element.ts";
import { e8_1_6_4 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.6-manage-it-customer-relationships/8.1.6.4-communicate-it-capabilities/element.ts";
import { e8_1_6_5 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.6-manage-it-customer-relationships/8.1.6.5-manage-it-requirements/element.ts";
import { e8_1_7 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.7-analyze-service-performance/element.ts";
import { e8_1_7_1 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.7-analyze-service-performance/8.1.7.1-assess-sla-compliance/element.ts";
import { e8_1_7_2 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.7-analyze-service-performance/8.1.7.2-triage-sla-compliance-issues/element.ts";
import { e8_1_7_3 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.7-analyze-service-performance/8.1.7.3-collect-feedback-about-it-products-and-services/element.ts";
import { e8_1_7_4 } from "./8.1-develop-and-manage-it-customer-relationships/8.1.7-analyze-service-performance/8.1.7.4-synthesize-and-distribute-it-performance-information/element.ts";
import { e8_2 } from "./8.2-develop-and-manage-it-business-strategy/element.ts";
import { e8_2_1 } from "./8.2-develop-and-manage-it-business-strategy/8.2.1-define-business-technology-and-governance-strategy/element.ts";
import { e8_2_1_1 } from "./8.2-develop-and-manage-it-business-strategy/8.2.1-define-business-technology-and-governance-strategy/8.2.1.1-build-and-maintain-it-strategic-intelligence/element.ts";
import { e8_2_1_2 } from "./8.2-develop-and-manage-it-business-strategy/8.2.1-define-business-technology-and-governance-strategy/8.2.1.2-monitor-and-map-current-and-emerging-technologies/element.ts";
import { e8_2_1_3 } from "./8.2-develop-and-manage-it-business-strategy/8.2.1-define-business-technology-and-governance-strategy/8.2.1.3-define-and-communicate-digital-transformation-strategy/element.ts";
import { e8_2_1_4 } from "./8.2-develop-and-manage-it-business-strategy/8.2.1-define-business-technology-and-governance-strategy/8.2.1.4-develop-it-strategic-alignment/element.ts";
import { e8_2_1_5 } from "./8.2-develop-and-manage-it-business-strategy/8.2.1-define-business-technology-and-governance-strategy/8.2.1.5-articulate-it-alignment-principles/element.ts";
import { e8_2_1_6 } from "./8.2-develop-and-manage-it-business-strategy/8.2.1-define-business-technology-and-governance-strategy/8.2.1.6-maintain-it-strategic-alignment/element.ts";
import { e8_2_2 } from "./8.2-develop-and-manage-it-business-strategy/8.2.2-manage-it-portfolio-strategy/element.ts";
import { e8_2_2_1 } from "./8.2-develop-and-manage-it-business-strategy/8.2.2-manage-it-portfolio-strategy/8.2.2.1-establish-and-validate-it-value-criteria/element.ts";
import { e8_2_2_2 } from "./8.2-develop-and-manage-it-business-strategy/8.2.2-manage-it-portfolio-strategy/8.2.2.2-determine-it-portfolio-investment-balance/element.ts";
import { e8_2_2_3 } from "./8.2-develop-and-manage-it-business-strategy/8.2.2-manage-it-portfolio-strategy/8.2.2.3-evaluate-proposed-it-investment-projects/element.ts";
import { e8_2_2_4 } from "./8.2-develop-and-manage-it-business-strategy/8.2.2-manage-it-portfolio-strategy/8.2.2.4-prioritize-it-projects/element.ts";
import { e8_2_2_5 } from "./8.2-develop-and-manage-it-business-strategy/8.2.2-manage-it-portfolio-strategy/8.2.2.5-align-it-resources-to-strategic-priorities/element.ts";
import { e8_2_2_6 } from "./8.2-develop-and-manage-it-business-strategy/8.2.2-manage-it-portfolio-strategy/8.2.2.6-align-it-portfolio-to-business-objectives/element.ts";
import { e8_2_3 } from "./8.2-develop-and-manage-it-business-strategy/8.2.3-define-and-maintain-enterprise-architecture/element.ts";
import { e8_2_3_1 } from "./8.2-develop-and-manage-it-business-strategy/8.2.3-define-and-maintain-enterprise-architecture/8.2.3.1-create-and-publish-enterprise-architecture-principles/element.ts";
import { e8_2_3_2 } from "./8.2-develop-and-manage-it-business-strategy/8.2.3-define-and-maintain-enterprise-architecture/8.2.3.2-establish-and-operate-enterprise-architecture-governance/element.ts";
import { e8_2_3_3 } from "./8.2-develop-and-manage-it-business-strategy/8.2.3-define-and-maintain-enterprise-architecture/8.2.3.3-research-technologies-to-innovate-it-services-and-solutions/element.ts";
import { e8_2_3_4 } from "./8.2-develop-and-manage-it-business-strategy/8.2.3-define-and-maintain-enterprise-architecture/8.2.3.4-provide-input-to-definition-and-prioritization-of-it-projects/element.ts";
import { e8_2_4 } from "./8.2-develop-and-manage-it-business-strategy/8.2.4-define-it-service-management-strategy/element.ts";
import { e8_2_4_1 } from "./8.2-develop-and-manage-it-business-strategy/8.2.4-define-it-service-management-strategy/8.2.4.1-establish-it-service-management-strategy-and-goals/element.ts";
import { e8_2_4_2 } from "./8.2-develop-and-manage-it-business-strategy/8.2.4-define-it-service-management-strategy/8.2.4.2-identify-it-service-operating-and-process-requirements/element.ts";
import { e8_2_4_3 } from "./8.2-develop-and-manage-it-business-strategy/8.2.4-define-it-service-management-strategy/8.2.4.3-define-it-service-catalog/element.ts";
import { e8_2_4_4 } from "./8.2-develop-and-manage-it-business-strategy/8.2.4-define-it-service-management-strategy/8.2.4.4-establish-it-service-management-framework/element.ts";
import { e8_2_4_5 } from "./8.2-develop-and-manage-it-business-strategy/8.2.4-define-it-service-management-strategy/8.2.4.5-define-and-implement-it-service-management/element.ts";
import { e8_2_4_6 } from "./8.2-develop-and-manage-it-business-strategy/8.2.4-define-it-service-management-strategy/8.2.4.6-define-and-deploy-support-service-management-process-tools-and-methods/element.ts";
import { e8_2_4_7 } from "./8.2-develop-and-manage-it-business-strategy/8.2.4-define-it-service-management-strategy/8.2.4.7-monitor-and-report-it-performance/element.ts";
import { e8_2_5 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/element.ts";
import { e8_2_5_1 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/8.2.5.1-determine-it-performance-measures/element.ts";
import { e8_2_5_2 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/8.2.5.2-define-it-control-points-and-assurance-procedures-governance-model/element.ts";
import { e8_2_5_3 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/8.2.5.3-monitor-and-analyze-overall-it-performance/element.ts";
import { e8_2_5_4 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/8.2.5.4-monitor-and-analyze-it-financial-performance/element.ts";
import { e8_2_5_5 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/8.2.5.5-monitor-and-analyze-it-value-and-benefits/element.ts";
import { e8_2_5_6 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/8.2.5.6-optimize-it-resource-allocation/element.ts";
import { e8_2_5_7 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/8.2.5.7-manage-it-projects-and-services-interdependencies/element.ts";
import { e8_2_5_8 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/8.2.5.8-report-it-service-and-project-performance/element.ts";
import { e8_2_5_9 } from "./8.2-develop-and-manage-it-business-strategy/8.2.5-control-it-management-system/8.2.5.9-select-deploy-and-operate-it-performance-analytics-tools/element.ts";
import { e8_2_6 } from "./8.2-develop-and-manage-it-business-strategy/8.2.6-manage-it-value-portfolio/element.ts";
import { e8_2_6_1 } from "./8.2-develop-and-manage-it-business-strategy/8.2.6-manage-it-value-portfolio/8.2.6.1-assess-performance-against-it-service-and-project-value-criteria/element.ts";
import { e8_2_6_2 } from "./8.2-develop-and-manage-it-business-strategy/8.2.6-manage-it-value-portfolio/8.2.6.2-quantify-value-of-it-service-and-project-portfolio-investments/element.ts";
import { e8_2_6_3 } from "./8.2-develop-and-manage-it-business-strategy/8.2.6-manage-it-value-portfolio/8.2.6.3-communicate-business-technology-value-contribution/element.ts";
import { e8_2_6_4 } from "./8.2-develop-and-manage-it-business-strategy/8.2.6-manage-it-value-portfolio/8.2.6.4-determine-and-implement-it-portfolio-adjustments/element.ts";
import { e8_2_7 } from "./8.2-develop-and-manage-it-business-strategy/8.2.7-define-and-manage-technology-innovation/element.ts";
import { e8_2_7_1 } from "./8.2-develop-and-manage-it-business-strategy/8.2.7-define-and-manage-technology-innovation/8.2.7.1-establish-selection-criteria-for-research-initiatives/element.ts";
import { e8_2_7_2 } from "./8.2-develop-and-manage-it-business-strategy/8.2.7-define-and-manage-technology-innovation/8.2.7.2-analyze-emerging-technology-concepts/element.ts";
import { e8_2_7_3 } from "./8.2-develop-and-manage-it-business-strategy/8.2.7-define-and-manage-technology-innovation/8.2.7.3-identify-technology-concepts-and-capabilities/element.ts";
import { e8_2_7_4 } from "./8.2-develop-and-manage-it-business-strategy/8.2.7-define-and-manage-technology-innovation/8.2.7.4-execute-it-research-projects/element.ts";
import { e8_2_7_5 } from "./8.2-develop-and-manage-it-business-strategy/8.2.7-define-and-manage-technology-innovation/8.2.7.5-evaluate-it-research-project-outcomes/element.ts";
import { e8_2_7_6 } from "./8.2-develop-and-manage-it-business-strategy/8.2.7-define-and-manage-technology-innovation/8.2.7.6-identify-and-promote-viable-concepts/element.ts";
import { e8_2_7_7 } from "./8.2-develop-and-manage-it-business-strategy/8.2.7-define-and-manage-technology-innovation/8.2.7.7-develop-and-plan-it-investment-projects/element.ts";
import { e8_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/element.ts";
import { e8_3_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/element.ts";
import { e8_3_1_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.1-determine-and-evaluate-it-regulatory-and-audit-requirements/element.ts";
import { e8_3_1_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.2-understand-business-unit-risk-tolerance/element.ts";
import { e8_3_1_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.3-establish-it-risk-tolerance/element.ts";
import { e8_3_1_4 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.4-establish-risk-ownership/element.ts";
import { e8_3_1_5 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.5-establish-and-maintain-risk-management-roles/element.ts";
import { e8_3_1_6 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.6-establish-compliance-objectives/element.ts";
import { e8_3_1_7 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.7-identify-systems-to-support-compliance/element.ts";
import { e8_3_1_8 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.8-identify-and-evaluate-it-risk/element.ts";
import { e8_3_1_9 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.9-evaluate-it-related-risks-resiliency/element.ts";
import { e8_3_1_10 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.10-create-it-risk-mitigation-strategies-and-approaches/element.ts";
import { e8_3_1_10_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.10-create-it-risk-mitigation-strategies-and-approaches/8.3.1.10.1-align-it-risk-management-with-cybersecurity-frameworks/element.ts";
import { e8_3_1_10_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.1-develop-it-compliance-risk-and-security-strategy/8.3.1.10-create-it-risk-mitigation-strategies-and-approaches/8.3.1.10.2-integrate-it-and-ot-risk-management-strategies/element.ts";
import { e8_3_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.2-develop-it-resilience-strategy/element.ts";
import { e8_3_2_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.2-develop-it-resilience-strategy/8.3.2.1-determine-it-delivery-resiliency/element.ts";
import { e8_3_2_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.2-develop-it-resilience-strategy/8.3.2.2-determine-critical-it-risks/element.ts";
import { e8_3_2_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.2-develop-it-resilience-strategy/8.3.2.3-prioritize-it-risks/element.ts";
import { e8_3_2_4 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.2-develop-it-resilience-strategy/8.3.2.4-establish-mitigation-approaches-for-it-risks/element.ts";
import { e8_3_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/element.ts";
import { e8_3_3_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.1-evaluate-enterprise-regulatory-and-compliance-obligations/element.ts";
import { e8_3_3_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.2-analyze-it-security-threat-impact/element.ts";
import { e8_3_3_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.3-create-and-maintain-it-compliance-requirements/element.ts";
import { e8_3_3_4 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.4-create-and-maintain-it-security-policies-standards-and-procedures/element.ts";
import { e8_3_3_5 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.5-develop-and-deploy-risk-management-training/element.ts";
import { e8_3_3_6 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.6-establish-risk-reporting-capabilities-and-responsibilities/element.ts";
import { e8_3_3_7 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.7-establish-communication-standards/element.ts";
import { e8_3_3_8 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.8-conduct-it-risk-and-threat-assessments/element.ts";
import { e8_3_3_9 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.9-monitor-and-manage-it-activity-risk/element.ts";
import { e8_3_3_10 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.3-control-it-risk-compliance-and-security/8.3.3.10-identify-supervise-and-monitor-it-risk-mitigation-measures/element.ts";
import { e8_3_4 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.4-plan-and-manage-it-continuity/element.ts";
import { e8_3_4_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.4-plan-and-manage-it-continuity/8.3.4.1-evaluate-it-continuity/element.ts";
import { e8_3_4_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.4-plan-and-manage-it-continuity/8.3.4.2-identify-it-continuity-gaps/element.ts";
import { e8_3_4_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.4-plan-and-manage-it-continuity/8.3.4.3-manage-it-business-continuity/element.ts";
import { e8_3_5 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.5-develop-and-manage-it-security-privacy-and-data-protection/element.ts";
import { e8_3_5_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.5-develop-and-manage-it-security-privacy-and-data-protection/8.3.5.1-assess-it-regulatory-and-confidentiality-requirements-and-policies/element.ts";
import { e8_3_5_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.5-develop-and-manage-it-security-privacy-and-data-protection/8.3.5.2-create-it-security-privacy-and-data-protection-risk-governance/element.ts";
import { e8_3_5_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.5-develop-and-manage-it-security-privacy-and-data-protection/8.3.5.3-define-it-data-security-and-privacy-policies-standards-and-procedures/element.ts";
import { e8_3_5_4 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.5-develop-and-manage-it-security-privacy-and-data-protection/8.3.5.4-review-and-monitor-physical-and-logical-it-data-security-measures/element.ts";
import { e8_3_5_5 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.5-develop-and-manage-it-security-privacy-and-data-protection/8.3.5.5-review-and-monitor-application-security-controls/element.ts";
import { e8_3_5_6 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.5-develop-and-manage-it-security-privacy-and-data-protection/8.3.5.6-review-and-monitor-it-physical-environment-security-controls/element.ts";
import { e8_3_5_7 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.5-develop-and-manage-it-security-privacy-and-data-protection/8.3.5.7-monitor-analyze-network-intrusion-detection-data-and-resolve-threats/element.ts";
import { e8_3_6 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.6-conduct-and-analyze-it-compliance-assessments/element.ts";
import { e8_3_6_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.6-conduct-and-analyze-it-compliance-assessments/8.3.6.1-conduct-projects-to-enhance-it-compliance-and-remediate-risk/element.ts";
import { e8_3_6_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.6-conduct-and-analyze-it-compliance-assessments/8.3.6.2-conduct-it-compliance-control-auditing-of-internal-and-external-services/element.ts";
import { e8_3_6_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.6-conduct-and-analyze-it-compliance-assessments/8.3.6.3-perform-it-compliance-reporting/element.ts";
import { e8_3_6_4 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.6-conduct-and-analyze-it-compliance-assessments/8.3.6.4-identify-and-escalate-it-compliance-issues-and-remediation-requirements/element.ts";
import { e8_3_6_5 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.6-conduct-and-analyze-it-compliance-assessments/8.3.6.5-support-external-audits-and-reports/element.ts";
import { e8_3_7 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.7-develop-and-execute-it-resilience-and-continuity-operations/element.ts";
import { e8_3_7_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.7-develop-and-execute-it-resilience-and-continuity-operations/8.3.7.1-conduct-it-resilience-improvement-projects/element.ts";
import { e8_3_7_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.7-develop-and-execute-it-resilience-and-continuity-operations/8.3.7.2-develop-document-and-maintain-it-business-continuity-planning/element.ts";
import { e8_3_7_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.7-develop-and-execute-it-resilience-and-continuity-operations/8.3.7.3-implement-and-enforce-change-control-procedures/element.ts";
import { e8_3_7_4 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.7-develop-and-execute-it-resilience-and-continuity-operations/8.3.7.4-execute-recurring-it-service-provider-business-continuity/element.ts";
import { e8_3_7_5 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.7-develop-and-execute-it-resilience-and-continuity-operations/8.3.7.5-provide-it-resilience-training/element.ts";
import { e8_3_7_6 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.7-develop-and-execute-it-resilience-and-continuity-operations/8.3.7.6-execute-recurring-it-business-operations-continuity/element.ts";
import { e8_3_8 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/element.ts";
import { e8_3_8_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.1-support-integration-of-identity-and-authorization-policies/element.ts";
import { e8_3_8_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.2-manage-it-user-directory/element.ts";
import { e8_3_8_3 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.3-manage-it-user-authorization/element.ts";
import { e8_3_8_4 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.4-manage-it-user-authentication-mechanisms/element.ts";
import { e8_3_8_4_1 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.4-manage-it-user-authentication-mechanisms/8.3.8.4.1-implement-multi-factor-authentication-mfa/element.ts";
import { e8_3_8_4_2 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.4-manage-it-user-authentication-mechanisms/8.3.8.4.2-implement-identity-federation-and-single-sign-on-sso/element.ts";
import { e8_3_8_5 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.5-audit-it-user-identity-and-authorization-systems/element.ts";
import { e8_3_8_6 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.6-respond-to-it-information-security-and-network-breaches/element.ts";
import { e8_3_8_7 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.7-conduct-penetration-testing/element.ts";
import { e8_3_8_8 } from "./8.3-develop-and-manage-it-resilience-and-risk/8.3.8-manage-it-user-identity-and-authorization/8.3.8.8-audit-integration-of-user-identity-and-authorization-systems/element.ts";
import { e8_4 } from "./8.4-manage-information/element.ts";
import { e8_4_1 } from "./8.4-manage-information/8.4.1-define-business-information-and-analytics-strategy/element.ts";
import { e8_4_1_1 } from "./8.4-manage-information/8.4.1-define-business-information-and-analytics-strategy/8.4.1.1-establish-data-information-and-analytic-objectives/element.ts";
import { e8_4_1_2 } from "./8.4-manage-information/8.4.1-define-business-information-and-analytics-strategy/8.4.1.2-establish-data-information-and-analytic-governance/element.ts";
import { e8_4_1_3 } from "./8.4-manage-information/8.4.1-define-business-information-and-analytics-strategy/8.4.1.3-access-it-data-analytic-capabilities/element.ts";
import { e8_4_2 } from "./8.4-manage-information/8.4.2-define-and-maintain-business-information-architecture/element.ts";
import { e8_4_2_1 } from "./8.4-manage-information/8.4.2-define-and-maintain-business-information-architecture/8.4.2.1-determine-enterprise-business-information-requirements/element.ts";
import { e8_4_2_2 } from "./8.4-manage-information/8.4.2-define-and-maintain-business-information-architecture/8.4.2.2-define-enterprise-data-models/element.ts";
import { e8_4_2_3 } from "./8.4-manage-information/8.4.2-define-and-maintain-business-information-architecture/8.4.2.3-identify-and-understand-external-data-sources/element.ts";
import { e8_4_2_4 } from "./8.4-manage-information/8.4.2-define-and-maintain-business-information-architecture/8.4.2.4-establish-data-ownership-and-stewardship-responsibilities/element.ts";
import { e8_4_2_5 } from "./8.4-manage-information/8.4.2-define-and-maintain-business-information-architecture/8.4.2.5-maintain-and-evolve-enterprise-data-and-information-architecture/element.ts";
import { e8_4_3 } from "./8.4-manage-information/8.4.3-define-and-execute-business-information-lifecycle-planning-and-control/element.ts";
import { e8_4_3_1 } from "./8.4-manage-information/8.4.3-define-and-execute-business-information-lifecycle-planning-and-control/8.4.3.1-define-and-maintain-enterprise-information-policies-standards-and-procedures/element.ts";
import { e8_4_3_2 } from "./8.4-manage-information/8.4.3-define-and-execute-business-information-lifecycle-planning-and-control/8.4.3.2-implement-and-execute-data-administration-responsibilities/element.ts";
import { e8_4_4 } from "./8.4-manage-information/8.4.4-manage-business-information/element.ts";
import { e8_4_4_1 } from "./8.4-manage-information/8.4.4-manage-business-information/8.4.4.1-monitor-and-control-business-information/element.ts";
import { e8_4_4_2 } from "./8.4-manage-information/8.4.4-manage-business-information/8.4.4.2-maintain-business-information-feeds-and-repositories/element.ts";
import { e8_4_4_3 } from "./8.4-manage-information/8.4.4-manage-business-information/8.4.4.3-perform-internal-usage-audits/element.ts";
import { e8_4_4_4 } from "./8.4-manage-information/8.4.4-manage-business-information/8.4.4.4-implement-and-administer-business-information-access/element.ts";
import { e8_5 } from "./8.5-develop-and-manage-services-solutions/element.ts";
import { e8_5_1 } from "./8.5-develop-and-manage-services-solutions/8.5.1-develop-service-solution-and-integration-strategy/element.ts";
import { e8_5_1_1 } from "./8.5-develop-and-manage-services-solutions/8.5.1-develop-service-solution-and-integration-strategy/8.5.1.1-determine-it-service-solution-development/element.ts";
import { e8_5_1_2 } from "./8.5-develop-and-manage-services-solutions/8.5.1-develop-service-solution-and-integration-strategy/8.5.1.2-define-it-service-solution-development-processes-standards/element.ts";
import { e8_5_1_3 } from "./8.5-develop-and-manage-services-solutions/8.5.1-develop-service-solution-and-integration-strategy/8.5.1.3-identify-deploy-and-support-development-methodologies-and-tools/element.ts";
import { e8_5_1_4 } from "./8.5-develop-and-manage-services-solutions/8.5.1-develop-service-solution-and-integration-strategy/8.5.1.4-establish-service-component-criteria/element.ts";
import { e8_5_1_5 } from "./8.5-develop-and-manage-services-solutions/8.5.1-develop-service-solution-and-integration-strategy/8.5.1.5-understand-and-select-reusable-service-components/element.ts";
import { e8_5_1_6 } from "./8.5-develop-and-manage-services-solutions/8.5.1-develop-service-solution-and-integration-strategy/8.5.1.6-maintain-service-component-portfolio/element.ts";
import { e8_5_1_7 } from "./8.5-develop-and-manage-services-solutions/8.5.1-develop-service-solution-and-integration-strategy/8.5.1.7-establish-development-standards-exception-governance/element.ts";
import { e8_5_2 } from "./8.5-develop-and-manage-services-solutions/8.5.2-manage-service-solution-lifecycle-planning/element.ts";
import { e8_5_2_1 } from "./8.5-develop-and-manage-services-solutions/8.5.2-manage-service-solution-lifecycle-planning/8.5.2.1-monitor-and-track-emerging-technology-capabilities/element.ts";
import { e8_5_2_2 } from "./8.5-develop-and-manage-services-solutions/8.5.2-manage-service-solution-lifecycle-planning/8.5.2.2-identify-it-services-solutions/element.ts";
import { e8_5_2_3 } from "./8.5-develop-and-manage-services-solutions/8.5.2-manage-service-solution-lifecycle-planning/8.5.2.3-determine-it-service-solution-approach/element.ts";
import { e8_5_2_4 } from "./8.5-develop-and-manage-services-solutions/8.5.2-manage-service-solution-lifecycle-planning/8.5.2.4-define-it-solution-lifecycle/element.ts";
import { e8_5_2_5 } from "./8.5-develop-and-manage-services-solutions/8.5.2-manage-service-solution-lifecycle-planning/8.5.2.5-develop-it-service-solution-sunset-plans/element.ts";
import { e8_5_3 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/element.ts";
import { e8_5_3_1 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/8.5.3.1-assess-it-application-and-infrastructure-architecture-constraints/element.ts";
import { e8_5_3_2 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/8.5.3.2-assess-business-constraints-on-it-service-solution/element.ts";
import { e8_5_3_3 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/8.5.3.3-determine-it-component-integration-requirements/element.ts";
import { e8_5_3_4 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/8.5.3.4-identify-opportunities-for-it-component-reuse/element.ts";
import { e8_5_3_5 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/8.5.3.5-promote-adoption-of-existing-service-solution-architecture/element.ts";
import { e8_5_3_6 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/8.5.3.6-develop-and-maintain-service-solution-architectures/element.ts";
import { e8_5_3_7 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/8.5.3.7-assess-it-service-solution-architecture-conformance/element.ts";
import { e8_5_3_8 } from "./8.5-develop-and-manage-services-solutions/8.5.3-develop-and-manage-service-solution-architecture/8.5.3.8-manage-architectural-exceptions/element.ts";
import { e8_5_4 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/element.ts";
import { e8_5_4_1 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/8.5.4.1-execute-it-service-solution-development-lifecycle/element.ts";
import { e8_5_4_1_1 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/8.5.4.1-execute-it-service-solution-development-lifecycle/8.5.4.1.1-assess-and-validate-it-service-solution-requirements/element.ts";
import { e8_5_4_1_2 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/8.5.4.1-execute-it-service-solution-development-lifecycle/8.5.4.1.2-create-service-solution-design/element.ts";
import { e8_5_4_1_3 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/8.5.4.1-execute-it-service-solution-development-lifecycle/8.5.4.1.3-build-and-test-it-service-solution-components/element.ts";
import { e8_5_4_1_4 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/8.5.4.1-execute-it-service-solution-development-lifecycle/8.5.4.1.4-integrate-it-components-and-services/element.ts";
import { e8_5_4_1_5 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/8.5.4.1-execute-it-service-solution-development-lifecycle/8.5.4.1.5-execute-it-service-solution-validation/element.ts";
import { e8_5_4_1_6 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/8.5.4.1-execute-it-service-solution-development-lifecycle/8.5.4.1.6-bundle-service-solution-deployment-packaging/element.ts";
import { e8_5_4_1_7 } from "./8.5-develop-and-manage-services-solutions/8.5.4-execute-it-service-solution-creation-and-testing/8.5.4.1-execute-it-service-solution-development-lifecycle/8.5.4.1.7-manage-service-solution-process-exceptions/element.ts";
import { e8_5_5 } from "./8.5-develop-and-manage-services-solutions/8.5.5-perform-service-solution-maintenance-and-testing/element.ts";
import { e8_5_5_1 } from "./8.5-develop-and-manage-services-solutions/8.5.5-perform-service-solution-maintenance-and-testing/8.5.5.1-execute-it-service-solution-maintenance-lifecycle/element.ts";
import { e8_5_5_1_1 } from "./8.5-develop-and-manage-services-solutions/8.5.5-perform-service-solution-maintenance-and-testing/8.5.5.1-execute-it-service-solution-maintenance-lifecycle/8.5.5.1.1-assess-it-remediation/element.ts";
import { e8_5_5_1_2 } from "./8.5-develop-and-manage-services-solutions/8.5.5-perform-service-solution-maintenance-and-testing/8.5.5.1-execute-it-service-solution-maintenance-lifecycle/8.5.5.1.2-modify-service-solution-design/element.ts";
import { e8_5_5_1_3 } from "./8.5-develop-and-manage-services-solutions/8.5.5-perform-service-solution-maintenance-and-testing/8.5.5.1-execute-it-service-solution-maintenance-lifecycle/8.5.5.1.3-perform-it-service-solution-remediation/element.ts";
import { e8_5_5_1_4 } from "./8.5-develop-and-manage-services-solutions/8.5.5-perform-service-solution-maintenance-and-testing/8.5.5.1-execute-it-service-solution-maintenance-lifecycle/8.5.5.1.4-manage-service-solution-operations/element.ts";
import { e8_5_5_1_5 } from "./8.5-develop-and-manage-services-solutions/8.5.5-perform-service-solution-maintenance-and-testing/8.5.5.1-execute-it-service-solution-maintenance-lifecycle/8.5.5.1.5-prepare-fixed-enhanced-service-solution-packaging/element.ts";
import { e8_6 } from "./8.6-deploy-services-solutions/element.ts";
import { e8_6_1 } from "./8.6-deploy-services-solutions/8.6.1-develop-and-manage-service-solution-deployment-strategy/element.ts";
import { e8_6_1_1 } from "./8.6-deploy-services-solutions/8.6.1-develop-and-manage-service-solution-deployment-strategy/8.6.1.1-assess-it-deployment-business-impact/element.ts";
import { e8_6_1_2 } from "./8.6-deploy-services-solutions/8.6.1-develop-and-manage-service-solution-deployment-strategy/8.6.1.2-establish-it-deployment-policies/element.ts";
import { e8_6_1_3 } from "./8.6-deploy-services-solutions/8.6.1-develop-and-manage-service-solution-deployment-strategy/8.6.1.3-define-and-create-deployment-procedure-workflow/element.ts";
import { e8_6_1_4 } from "./8.6-deploy-services-solutions/8.6.1-develop-and-manage-service-solution-deployment-strategy/8.6.1.4-define-it-change-release-standards/element.ts";
import { e8_6_1_5 } from "./8.6-deploy-services-solutions/8.6.1-develop-and-manage-service-solution-deployment-strategy/8.6.1.5-assign-deployment-approval-responsibilities/element.ts";
import { e8_6_1_6 } from "./8.6-deploy-services-solutions/8.6.1-develop-and-manage-service-solution-deployment-strategy/8.6.1.6-analyze-deployments-outcomes/element.ts";
import { e8_6_2 } from "./8.6-deploy-services-solutions/8.6.2-plan-service-and-solution-implementation/element.ts";
import { e8_6_2_1 } from "./8.6-deploy-services-solutions/8.6.2-plan-service-and-solution-implementation/8.6.2.1-assess-it-deployment-risk/element.ts";
import { e8_6_2_2 } from "./8.6-deploy-services-solutions/8.6.2-plan-service-and-solution-implementation/8.6.2.2-define-implementation-schedule-and-roll-out-sequence/element.ts";
import { e8_6_2_3 } from "./8.6-deploy-services-solutions/8.6.2-plan-service-and-solution-implementation/8.6.2.3-determine-implementation-requirements/element.ts";
import { e8_6_2_4 } from "./8.6-deploy-services-solutions/8.6.2-plan-service-and-solution-implementation/8.6.2.4-plan-and-align-user-testing-and-resources/element.ts";
import { e8_6_2_5 } from "./8.6-deploy-services-solutions/8.6.2-plan-service-and-solution-implementation/8.6.2.5-develop-it-training/element.ts";
import { e8_6_2_6 } from "./8.6-deploy-services-solutions/8.6.2-plan-service-and-solution-implementation/8.6.2.6-create-implementation-communications/element.ts";
import { e8_6_2_7 } from "./8.6-deploy-services-solutions/8.6.2-plan-service-and-solution-implementation/8.6.2.7-manage-it-roll-back-procedures/element.ts";
import { e8_6_3 } from "./8.6-deploy-services-solutions/8.6.3-manage-change-deployment-control/element.ts";
import { e8_6_3_1 } from "./8.6-deploy-services-solutions/8.6.3-manage-change-deployment-control/8.6.3.1-asses-it-change-release-impact/element.ts";
import { e8_6_3_2 } from "./8.6-deploy-services-solutions/8.6.3-manage-change-deployment-control/8.6.3.2-confirm-change-release-compliance/element.ts";
import { e8_6_3_3 } from "./8.6-deploy-services-solutions/8.6.3-manage-change-deployment-control/8.6.3.3-assess-it-change-release-risk/element.ts";
import { e8_6_3_4 } from "./8.6-deploy-services-solutions/8.6.3-manage-change-deployment-control/8.6.3.4-consolidate-it-change/element.ts";
import { e8_6_3_5 } from "./8.6-deploy-services-solutions/8.6.3-manage-change-deployment-control/8.6.3.5-create-and-communicate-deployment-schedule/element.ts";
import { e8_6_3_6 } from "./8.6-deploy-services-solutions/8.6.3-manage-change-deployment-control/8.6.3.6-approve-change-release-deployment/element.ts";
import { e8_6_3_7 } from "./8.6-deploy-services-solutions/8.6.3-manage-change-deployment-control/8.6.3.7-document-it-change-release-outcome/element.ts";
import { e8_6_4 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/element.ts";
import { e8_6_4_1 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/8.6.4.1-confirm-hardware-software-operational-status/element.ts";
import { e8_6_4_2 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/8.6.4.2-confirm-operational-availability/element.ts";
import { e8_6_4_3 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/8.6.4.3-execute-internal-it-implementation-plan/element.ts";
import { e8_6_4_4 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/8.6.4.4-confirm-implementation-completion/element.ts";
import { e8_6_4_5 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/8.6.4.5-implement-software-change-release/element.ts";
import { e8_6_4_6 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/8.6.4.6-perform-post-installation-testing/element.ts";
import { e8_6_4_7 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/8.6.4.7-distribute-software-components-network-wide/element.ts";
import { e8_6_4_8 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/8.6.4.8-verify-change-release-implementation-success/element.ts";
import { e8_6_4_9 } from "./8.6-deploy-services-solutions/8.6.4-implement-technology-solutions/8.6.4.9-execute-roll-back-plan/element.ts";
import { e8_6_5 } from "./8.6-deploy-services-solutions/8.6.5-perform-service-and-solution-rollout/element.ts";
import { e8_6_5_1 } from "./8.6-deploy-services-solutions/8.6.5-perform-service-and-solution-rollout/8.6.5.1-conduct-it-training/element.ts";
import { e8_6_5_2 } from "./8.6-deploy-services-solutions/8.6.5-perform-service-and-solution-rollout/8.6.5.2-prepare-and-distribute-service-solution-communications/element.ts";
import { e8_6_5_3 } from "./8.6-deploy-services-solutions/8.6.5-perform-service-and-solution-rollout/8.6.5.3-support-organizational-changes/element.ts";
import { e8_6_5_4 } from "./8.6-deploy-services-solutions/8.6.5-perform-service-and-solution-rollout/8.6.5.4-execute-rollout-plans/element.ts";
import { e8_6_5_5 } from "./8.6-deploy-services-solutions/8.6.5-perform-service-and-solution-rollout/8.6.5.5-provide-rollout-support/element.ts";
import { e8_6_5_6 } from "./8.6-deploy-services-solutions/8.6.5-perform-service-and-solution-rollout/8.6.5.6-manage-rollout-support-capabilities/element.ts";
import { e8_6_5_7 } from "./8.6-deploy-services-solutions/8.6.5-perform-service-and-solution-rollout/8.6.5.7-monitor-and-record-rollout-issues/element.ts";
import { e8_7 } from "./8.7-create-and-manage-support-services-solutions/element.ts";
import { e8_7_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.1-define-and-establish-service-delivery-strategy/element.ts";
import { e8_7_1_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.1-define-and-establish-service-delivery-strategy/8.7.1.1-assess-business-objectives-and-it-service-delivery/element.ts";
import { e8_7_1_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.1-define-and-establish-service-delivery-strategy/8.7.1.2-define-it-service-delivery-portfolio/element.ts";
import { e8_7_1_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.1-define-and-establish-service-delivery-strategy/8.7.1.3-create-and-maintain-it-service-delivery-model/element.ts";
import { e8_7_1_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.1-define-and-establish-service-delivery-strategy/8.7.1.4-determine-it-service-delivery-locations-and-activities/element.ts";
import { e8_7_1_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.1-define-and-establish-service-delivery-strategy/8.7.1.5-define-it-service-delivery-sourcing-strategy/element.ts";
import { e8_7_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.2-define-and-develop-service-support-strategy/element.ts";
import { e8_7_2_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.2-define-and-develop-service-support-strategy/8.7.2.1-assess-business-objectives-and-it-service-support-delivery/element.ts";
import { e8_7_2_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.2-define-and-develop-service-support-strategy/8.7.2.2-define-it-service-support-portfolio/element.ts";
import { e8_7_2_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.2-define-and-develop-service-support-strategy/8.7.2.3-create-and-maintain-it-support-model/element.ts";
import { e8_7_2_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.2-define-and-develop-service-support-strategy/8.7.2.4-develop-it-support-service-sourcing-strategy/element.ts";
import { e8_7_2_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.2-define-and-develop-service-support-strategy/8.7.2.5-establish-support-service-framework/element.ts";
import { e8_7_2_6 } from "./8.7-create-and-manage-support-services-solutions/8.7.2-define-and-develop-service-support-strategy/8.7.2.6-provide-service-support-tools-and-technology/element.ts";
import { e8_7_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.3-plan-and-manage-service-delivery-control/element.ts";
import { e8_7_3_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.3-plan-and-manage-service-delivery-control/8.7.3.1-plan-operational-activities-for-it-service-delivery/element.ts";
import { e8_7_3_1_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.3-plan-and-manage-service-delivery-control/8.7.3.1-plan-operational-activities-for-it-service-delivery/8.7.3.1.1-schedule-service-delivery-resources/element.ts";
import { e8_7_3_1_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.3-plan-and-manage-service-delivery-control/8.7.3.1-plan-operational-activities-for-it-service-delivery/8.7.3.1.2-maintain-optimize-batch-job-schedule/element.ts";
import { e8_7_3_1_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.3-plan-and-manage-service-delivery-control/8.7.3.1-plan-operational-activities-for-it-service-delivery/8.7.3.1.3-schedule-change-release-windows/element.ts";
import { e8_7_3_1_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.3-plan-and-manage-service-delivery-control/8.7.3.1-plan-operational-activities-for-it-service-delivery/8.7.3.1.4-schedule-optimize-backup-and-archive-activities/element.ts";
import { e8_7_3_1_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.3-plan-and-manage-service-delivery-control/8.7.3.1-plan-operational-activities-for-it-service-delivery/8.7.3.1.5-balance-operational-workloads-across-available-infrastructure-components/element.ts";
import { e8_7_3_1_6 } from "./8.7-create-and-manage-support-services-solutions/8.7.3-plan-and-manage-service-delivery-control/8.7.3.1-plan-operational-activities-for-it-service-delivery/8.7.3.1.6-determine-specific-problem-support-procedures/element.ts";
import { e8_7_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.4-develop-and-manage-infrastructure-resource-planning/element.ts";
import { e8_7_4_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.4-develop-and-manage-infrastructure-resource-planning/8.7.4.1-develop-it-service-delivery-strategy/element.ts";
import { e8_7_4_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.4-develop-and-manage-infrastructure-resource-planning/8.7.4.2-assess-it-infrastructure-business-objectives/element.ts";
import { e8_7_4_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.4-develop-and-manage-infrastructure-resource-planning/8.7.4.3-determine-ongoing-it-infrastructure-capabilities/element.ts";
import { e8_7_4_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.4-develop-and-manage-infrastructure-resource-planning/8.7.4.4-plan-it-infrastructure-change/element.ts";
import { e8_7_4_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.4-develop-and-manage-infrastructure-resource-planning/8.7.4.5-plan-and-budget-it-license-usage-volumes/element.ts";
import { e8_7_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/element.ts";
import { e8_7_5_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.1-understand-it-support-demand-patterns/element.ts";
import { e8_7_5_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.2-determine-required-support-resource-levels-responsibilities-and-capabilities/element.ts";
import { e8_7_5_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.3-maintain-service-support-knowledge-repository/element.ts";
import { e8_7_5_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.4-maintain-service-support-learning/element.ts";
import { e8_7_5_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.5-communicate-service-support-needs/element.ts";
import { e8_7_5_6 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.6-define-it-escalation-mechanisms/element.ts";
import { e8_7_5_7 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.7-manage-it-service-support-resources/element.ts";
import { e8_7_5_8 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.8-coordinate-with-external-support-providers/element.ts";
import { e8_7_5_9 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.9-triage-it-service-delivery-incidents/element.ts";
import { e8_7_5_10 } from "./8.7-create-and-manage-support-services-solutions/8.7.5-define-service-support-planning/8.7.5.10-monitor-it-service-support-performance/element.ts";
import { e8_7_6 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/element.ts";
import { e8_7_6_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/8.7.6.1-operate-and-monitor-online-systems/element.ts";
import { e8_7_6_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/8.7.6.2-run-and-monitor-batch-job-schedule/element.ts";
import { e8_7_6_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/8.7.6.3-manage-service-delivery-workloads/element.ts";
import { e8_7_6_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/8.7.6.4-manage-infrastructure-performance-and-capacity/element.ts";
import { e8_7_6_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/8.7.6.5-respond-to-unplanned-operational-issues/element.ts";
import { e8_7_6_6 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/8.7.6.6-produce-and-distribute-output-media/element.ts";
import { e8_7_6_7 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/8.7.6.7-monitor-it-infrastructure-security/element.ts";
import { e8_7_6_8 } from "./8.7-create-and-manage-support-services-solutions/8.7.6-develop-and-manage-service-delivery-operations/8.7.6.8-manage-it-infrastructure-data-recovery/element.ts";
import { e8_7_7 } from "./8.7-create-and-manage-support-services-solutions/8.7.7-manage-infrastructure-resource-administration/element.ts";
import { e8_7_7_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.7-manage-infrastructure-resource-administration/8.7.7.1-manage-infrastructure-configuration/element.ts";
import { e8_7_7_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.7-manage-infrastructure-resource-administration/8.7.7.2-perform-infrastructure-component-maintenance/element.ts";
import { e8_7_7_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.7-manage-infrastructure-resource-administration/8.7.7.3-install-configure-upgrade-infrastructure-components/element.ts";
import { e8_7_7_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.7-manage-infrastructure-resource-administration/8.7.7.4-maintain-it-asset-records/element.ts";
import { e8_7_7_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.7-manage-infrastructure-resource-administration/8.7.7.5-administer-it-licenses-user-agreements/element.ts";
import { e8_7_7_6 } from "./8.7-create-and-manage-support-services-solutions/8.7.7-manage-infrastructure-resource-administration/8.7.7.6-provide-it-infrastructure-service-and-capabilities/element.ts";
import { e8_7_8 } from "./8.7-create-and-manage-support-services-solutions/8.7.8-operate-it-user-support/element.ts";
import { e8_7_8_1 } from "./8.7-create-and-manage-support-services-solutions/8.7.8-operate-it-user-support/8.7.8.1-triage-it-issues-requests/element.ts";
import { e8_7_8_2 } from "./8.7-create-and-manage-support-services-solutions/8.7.8-operate-it-user-support/8.7.8.2-provide-it-resolution-capabilities/element.ts";
import { e8_7_8_3 } from "./8.7-create-and-manage-support-services-solutions/8.7.8-operate-it-user-support/8.7.8.3-manage-it-user-requests/element.ts";
import { e8_7_8_4 } from "./8.7-create-and-manage-support-services-solutions/8.7.8-operate-it-user-support/8.7.8.4-escalate-it-requests/element.ts";
import { e8_7_8_5 } from "./8.7-create-and-manage-support-services-solutions/8.7.8-operate-it-user-support/8.7.8.5-resolve-it-issues-requests/element.ts";
import { e8_7_8_6 } from "./8.7-create-and-manage-support-services-solutions/8.7.8-operate-it-user-support/8.7.8.6-execute-it-continuity-and-recovery-action/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e8,
  e8_1,
  e8_1_1,
  e8_1_1_1,
  e8_1_1_2,
  e8_1_2,
  e8_1_2_1,
  e8_1_2_2,
  e8_1_2_3,
  e8_1_2_4,
  e8_1_3,
  e8_1_3_1,
  e8_1_3_2,
  e8_1_3_3,
  e8_1_3_4,
  e8_1_3_5,
  e8_1_4,
  e8_1_4_1,
  e8_1_4_2,
  e8_1_4_3,
  e8_1_4_4,
  e8_1_4_5,
  e8_1_4_6,
  e8_1_4_7,
  e8_1_4_8,
  e8_1_4_9,
  e8_1_5,
  e8_1_5_1,
  e8_1_5_2,
  e8_1_5_3,
  e8_1_5_4,
  e8_1_5_5,
  e8_1_5_6,
  e8_1_5_7,
  e8_1_6,
  e8_1_6_1,
  e8_1_6_2,
  e8_1_6_3,
  e8_1_6_4,
  e8_1_6_5,
  e8_1_7,
  e8_1_7_1,
  e8_1_7_2,
  e8_1_7_3,
  e8_1_7_4,
  e8_2,
  e8_2_1,
  e8_2_1_1,
  e8_2_1_2,
  e8_2_1_3,
  e8_2_1_4,
  e8_2_1_5,
  e8_2_1_6,
  e8_2_2,
  e8_2_2_1,
  e8_2_2_2,
  e8_2_2_3,
  e8_2_2_4,
  e8_2_2_5,
  e8_2_2_6,
  e8_2_3,
  e8_2_3_1,
  e8_2_3_2,
  e8_2_3_3,
  e8_2_3_4,
  e8_2_4,
  e8_2_4_1,
  e8_2_4_2,
  e8_2_4_3,
  e8_2_4_4,
  e8_2_4_5,
  e8_2_4_6,
  e8_2_4_7,
  e8_2_5,
  e8_2_5_1,
  e8_2_5_2,
  e8_2_5_3,
  e8_2_5_4,
  e8_2_5_5,
  e8_2_5_6,
  e8_2_5_7,
  e8_2_5_8,
  e8_2_5_9,
  e8_2_6,
  e8_2_6_1,
  e8_2_6_2,
  e8_2_6_3,
  e8_2_6_4,
  e8_2_7,
  e8_2_7_1,
  e8_2_7_2,
  e8_2_7_3,
  e8_2_7_4,
  e8_2_7_5,
  e8_2_7_6,
  e8_2_7_7,
  e8_3,
  e8_3_1,
  e8_3_1_1,
  e8_3_1_2,
  e8_3_1_3,
  e8_3_1_4,
  e8_3_1_5,
  e8_3_1_6,
  e8_3_1_7,
  e8_3_1_8,
  e8_3_1_9,
  e8_3_1_10,
  e8_3_1_10_1,
  e8_3_1_10_2,
  e8_3_2,
  e8_3_2_1,
  e8_3_2_2,
  e8_3_2_3,
  e8_3_2_4,
  e8_3_3,
  e8_3_3_1,
  e8_3_3_2,
  e8_3_3_3,
  e8_3_3_4,
  e8_3_3_5,
  e8_3_3_6,
  e8_3_3_7,
  e8_3_3_8,
  e8_3_3_9,
  e8_3_3_10,
  e8_3_4,
  e8_3_4_1,
  e8_3_4_2,
  e8_3_4_3,
  e8_3_5,
  e8_3_5_1,
  e8_3_5_2,
  e8_3_5_3,
  e8_3_5_4,
  e8_3_5_5,
  e8_3_5_6,
  e8_3_5_7,
  e8_3_6,
  e8_3_6_1,
  e8_3_6_2,
  e8_3_6_3,
  e8_3_6_4,
  e8_3_6_5,
  e8_3_7,
  e8_3_7_1,
  e8_3_7_2,
  e8_3_7_3,
  e8_3_7_4,
  e8_3_7_5,
  e8_3_7_6,
  e8_3_8,
  e8_3_8_1,
  e8_3_8_2,
  e8_3_8_3,
  e8_3_8_4,
  e8_3_8_4_1,
  e8_3_8_4_2,
  e8_3_8_5,
  e8_3_8_6,
  e8_3_8_7,
  e8_3_8_8,
  e8_4,
  e8_4_1,
  e8_4_1_1,
  e8_4_1_2,
  e8_4_1_3,
  e8_4_2,
  e8_4_2_1,
  e8_4_2_2,
  e8_4_2_3,
  e8_4_2_4,
  e8_4_2_5,
  e8_4_3,
  e8_4_3_1,
  e8_4_3_2,
  e8_4_4,
  e8_4_4_1,
  e8_4_4_2,
  e8_4_4_3,
  e8_4_4_4,
  e8_5,
  e8_5_1,
  e8_5_1_1,
  e8_5_1_2,
  e8_5_1_3,
  e8_5_1_4,
  e8_5_1_5,
  e8_5_1_6,
  e8_5_1_7,
  e8_5_2,
  e8_5_2_1,
  e8_5_2_2,
  e8_5_2_3,
  e8_5_2_4,
  e8_5_2_5,
  e8_5_3,
  e8_5_3_1,
  e8_5_3_2,
  e8_5_3_3,
  e8_5_3_4,
  e8_5_3_5,
  e8_5_3_6,
  e8_5_3_7,
  e8_5_3_8,
  e8_5_4,
  e8_5_4_1,
  e8_5_4_1_1,
  e8_5_4_1_2,
  e8_5_4_1_3,
  e8_5_4_1_4,
  e8_5_4_1_5,
  e8_5_4_1_6,
  e8_5_4_1_7,
  e8_5_5,
  e8_5_5_1,
  e8_5_5_1_1,
  e8_5_5_1_2,
  e8_5_5_1_3,
  e8_5_5_1_4,
  e8_5_5_1_5,
  e8_6,
  e8_6_1,
  e8_6_1_1,
  e8_6_1_2,
  e8_6_1_3,
  e8_6_1_4,
  e8_6_1_5,
  e8_6_1_6,
  e8_6_2,
  e8_6_2_1,
  e8_6_2_2,
  e8_6_2_3,
  e8_6_2_4,
  e8_6_2_5,
  e8_6_2_6,
  e8_6_2_7,
  e8_6_3,
  e8_6_3_1,
  e8_6_3_2,
  e8_6_3_3,
  e8_6_3_4,
  e8_6_3_5,
  e8_6_3_6,
  e8_6_3_7,
  e8_6_4,
  e8_6_4_1,
  e8_6_4_2,
  e8_6_4_3,
  e8_6_4_4,
  e8_6_4_5,
  e8_6_4_6,
  e8_6_4_7,
  e8_6_4_8,
  e8_6_4_9,
  e8_6_5,
  e8_6_5_1,
  e8_6_5_2,
  e8_6_5_3,
  e8_6_5_4,
  e8_6_5_5,
  e8_6_5_6,
  e8_6_5_7,
  e8_7,
  e8_7_1,
  e8_7_1_1,
  e8_7_1_2,
  e8_7_1_3,
  e8_7_1_4,
  e8_7_1_5,
  e8_7_2,
  e8_7_2_1,
  e8_7_2_2,
  e8_7_2_3,
  e8_7_2_4,
  e8_7_2_5,
  e8_7_2_6,
  e8_7_3,
  e8_7_3_1,
  e8_7_3_1_1,
  e8_7_3_1_2,
  e8_7_3_1_3,
  e8_7_3_1_4,
  e8_7_3_1_5,
  e8_7_3_1_6,
  e8_7_4,
  e8_7_4_1,
  e8_7_4_2,
  e8_7_4_3,
  e8_7_4_4,
  e8_7_4_5,
  e8_7_5,
  e8_7_5_1,
  e8_7_5_2,
  e8_7_5_3,
  e8_7_5_4,
  e8_7_5_5,
  e8_7_5_6,
  e8_7_5_7,
  e8_7_5_8,
  e8_7_5_9,
  e8_7_5_10,
  e8_7_6,
  e8_7_6_1,
  e8_7_6_2,
  e8_7_6_3,
  e8_7_6_4,
  e8_7_6_5,
  e8_7_6_6,
  e8_7_6_7,
  e8_7_6_8,
  e8_7_7,
  e8_7_7_1,
  e8_7_7_2,
  e8_7_7_3,
  e8_7_7_4,
  e8_7_7_5,
  e8_7_7_6,
  e8_7_8,
  e8_7_8_1,
  e8_7_8_2,
  e8_7_8_3,
  e8_7_8_4,
  e8_7_8_5,
  e8_7_8_6,
];
