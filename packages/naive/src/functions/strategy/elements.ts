// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e1 } from "./element.ts";
import { e1_1 } from "./1.1-define-the-business-concept-and-long-term-vision/element.ts";
import { e1_1_1 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/element.ts";
import { e1_1_1_1 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.1-identify-competitors/element.ts";
import { e1_1_1_2 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.2-analyze-and-evaluate-competition/element.ts";
import { e1_1_1_3 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.3-identify-potential-product-or-service-alternatives/element.ts";
import { e1_1_1_4 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.4-identify-economic-trends/element.ts";
import { e1_1_1_5 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.5-identify-political-and-regulatory-factors/element.ts";
import { e1_1_1_6 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.6-identify-environmental-factors/element.ts";
import { e1_1_1_7 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.7-identify-social-and-cultural-changes/element.ts";
import { e1_1_1_8 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.8-assess-new-technologies/element.ts";
import { e1_1_1_9 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.9-analyze-demographics/element.ts";
import { e1_1_1_10 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.10-evaluate-intellectual-property/element.ts";
import { e1_1_2 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/element.ts";
import { e1_1_2_1 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/1.1.2.1-conduct-qualitative-quantitative-research-and-assessments/element.ts";
import { e1_1_2_2 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/1.1.2.2-capture-customer-needs-and-wants/element.ts";
import { e1_1_2_3 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/1.1.2.3-assess-customer-needs-and-wants/element.ts";
import { e1_1_3 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.3-assess-the-internal-environment/element.ts";
import { e1_1_3_1 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.3-assess-the-internal-environment/1.1.3.1-analyze-organizational-characteristics/element.ts";
import { e1_1_3_2 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.3-assess-the-internal-environment/1.1.3.2-analyze-internal-operations/element.ts";
import { e1_1_3_3 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.3-assess-the-internal-environment/1.1.3.3-create-baselines-for-current-processes/element.ts";
import { e1_1_3_4 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.3-assess-the-internal-environment/1.1.3.4-analyze-systems-and-technology/element.ts";
import { e1_1_3_5 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.3-assess-the-internal-environment/1.1.3.5-analyze-financial-health/element.ts";
import { e1_1_3_6 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.3-assess-the-internal-environment/1.1.3.6-identify-core-competencies/element.ts";
import { e1_1_4 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.4-establish-strategic-vision/element.ts";
import { e1_1_4_1 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.4-establish-strategic-vision/1.1.4.1-define-the-strategic-vision/element.ts";
import { e1_1_4_2 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.4-establish-strategic-vision/1.1.4.2-align-stakeholders-around-strategic-vision/element.ts";
import { e1_1_4_3 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.4-establish-strategic-vision/1.1.4.3-communicate-strategic-vision-to-stakeholders/element.ts";
import { e1_1_5 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/element.ts";
import { e1_1_5_1 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/1.1.5.1-identify-restructuring-opportunities/element.ts";
import { e1_1_5_2 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/1.1.5.2-perform-due-diligence/element.ts";
import { e1_1_5_3 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/1.1.5.3-analyze-deal-options/element.ts";
import { e1_1_5_3_1 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/1.1.5.3-analyze-deal-options/1.1.5.3.1-evaluate-acquisition-options/element.ts";
import { e1_1_5_3_2 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/1.1.5.3-analyze-deal-options/1.1.5.3.2-evaluate-merger-options/element.ts";
import { e1_1_5_3_3 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/1.1.5.3-analyze-deal-options/1.1.5.3.3-evaluate-de-merger-options/element.ts";
import { e1_1_5_3_4 } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/1.1.5.3-analyze-deal-options/1.1.5.3.4-evaluate-divesture-options/element.ts";
import { e1_2 } from "./1.2-develop-business-strategy/element.ts";
import { e1_2_1 } from "./1.2-develop-business-strategy/1.2.1-develop-overall-mission-statement/element.ts";
import { e1_2_1_1 } from "./1.2-develop-business-strategy/1.2.1-develop-overall-mission-statement/1.2.1.1-define-current-business/element.ts";
import { e1_2_1_2 } from "./1.2-develop-business-strategy/1.2.1-develop-overall-mission-statement/1.2.1.2-formulate-mission/element.ts";
import { e1_2_1_3 } from "./1.2-develop-business-strategy/1.2.1-develop-overall-mission-statement/1.2.1.3-communicate-mission/element.ts";
import { e1_2_2 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/element.ts";
import { e1_2_2_1 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.1-define-strategic-options/element.ts";
import { e1_2_2_1_1 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.1-define-strategic-options/1.2.2.1.1-select-partnerships-and-relationships-to-support-the-extended-enterprise/element.ts";
import { e1_2_2_2 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.2-assess-and-analyze-impact-of-each-option/element.ts";
import { e1_2_2_2_1 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.2-assess-and-analyze-impact-of-each-option/1.2.2.2.1-identify-implications-for-key-operating-model-business-elements-that-require-change/element.ts";
import { e1_2_2_2_2 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.2-assess-and-analyze-impact-of-each-option/1.2.2.2.2-identify-implications-for-key-technology-aspects/element.ts";
import { e1_2_2_3 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.3-evaluate-b2b-options/element.ts";
import { e1_2_2_4 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.4-evaluate-b2c-options/element.ts";
import { e1_2_2_5 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.5-evaluate-partner-alliance-options/element.ts";
import { e1_2_2_6 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.6-evaluate-ip-acquisition-options/element.ts";
import { e1_2_2_7 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.7-evaluate-innovation-options/element.ts";
import { e1_2_2_8 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.8-evaluate-sustainability-options/element.ts";
import { e1_2_2_9 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.9-evaluate-global-support-options/element.ts";
import { e1_2_2_10 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.10-evaluate-shared-services-options/element.ts";
import { e1_2_2_11 } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.11-evaluate-lean-continuous-improvement-options/element.ts";
import { e1_2_3 } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/element.ts";
import { e1_2_3_1 } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.1-develop-partner-alliance-strategy/element.ts";
import { e1_2_3_2 } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.2-develop-sustainability-strategy/element.ts";
import { e1_2_3_3 } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.3-develop-merger-demerger-acquisition-exit-strategy/element.ts";
import { e1_2_3_4 } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.4-develop-innovation-strategy/element.ts";
import { e1_2_3_5 } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.5-develop-global-support-strategy/element.ts";
import { e1_2_3_6 } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.6-develop-shared-services-strategy/element.ts";
import { e1_2_3_7 } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.7-develop-lean-continuous-improvement-strategy/element.ts";
import { e1_2_4 } from "./1.2-develop-business-strategy/1.2.4-coordinate-and-align-cross-functional-and-process-strategies/element.ts";
import { e1_2_5 } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/element.ts";
import { e1_2_5_1 } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.1-evaluate-breadth-and-depth-of-organizational-structure/element.ts";
import { e1_2_5_2 } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.2-perform-job-specific-roles-mapping-and-value-added-analyses/element.ts";
import { e1_2_5_3 } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.3-develop-role-activity-diagrams-to-assess-hand-off-activity/element.ts";
import { e1_2_5_4 } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.4-perform-organization-redesign-workshops/element.ts";
import { e1_2_5_5 } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.5-design-the-relationships-between-organizational-units/element.ts";
import { e1_2_5_6 } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.6-develop-role-analysis-and-activity-diagrams-for-key-processes/element.ts";
import { e1_2_5_7 } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.7-assess-organizational-implication-of-feasible-alternatives/element.ts";
import { e1_2_5_8 } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.8-migrate-to-new-organization/element.ts";
import { e1_2_6 } from "./1.2-develop-business-strategy/1.2.6-develop-and-set-organizational-objectives/element.ts";
import { e1_2_6_1 } from "./1.2-develop-business-strategy/1.2.6-develop-and-set-organizational-objectives/1.2.6.1-identify-organizational-objectives/element.ts";
import { e1_2_6_2 } from "./1.2-develop-business-strategy/1.2.6-develop-and-set-organizational-objectives/1.2.6.2-establish-baseline-metrics/element.ts";
import { e1_2_6_3 } from "./1.2-develop-business-strategy/1.2.6-develop-and-set-organizational-objectives/1.2.6.3-monitor-performance-against-objective/element.ts";
import { e1_2_7 } from "./1.2-develop-business-strategy/1.2.7-formulate-business-unit-strategies/element.ts";
import { e1_2_7_1 } from "./1.2-develop-business-strategy/1.2.7-formulate-business-unit-strategies/1.2.7.1-analyze-business-unit-strategies/element.ts";
import { e1_2_7_2 } from "./1.2-develop-business-strategy/1.2.7-formulate-business-unit-strategies/1.2.7.2-identify-core-competency-for-each-business-unit/element.ts";
import { e1_2_7_3 } from "./1.2-develop-business-strategy/1.2.7-formulate-business-unit-strategies/1.2.7.3-refine-business-unit-strategies-in-support-of-organizational-strategy/element.ts";
import { e1_2_8 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/element.ts";
import { e1_2_8_1 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.1-assess-customer-experience/element.ts";
import { e1_2_8_1_1 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.1-assess-customer-experience/1.2.8.1.1-identify-and-review-customer-touchpoints/element.ts";
import { e1_2_8_1_2 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.1-assess-customer-experience/1.2.8.1.2-assess-customer-experience-across-touchpoints/element.ts";
import { e1_2_8_1_3 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.1-assess-customer-experience/1.2.8.1.3-perform-root-cause-analysis-of-problematic-customer-experiences/element.ts";
import { e1_2_8_2 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.2-design-customer-experience/element.ts";
import { e1_2_8_2_1 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.2-design-customer-experience/1.2.8.2.1-define-and-manage-personas/element.ts";
import { e1_2_8_2_2 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.2-design-customer-experience/1.2.8.2.2-create-customer-journey-maps/element.ts";
import { e1_2_8_2_3 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.2-design-customer-experience/1.2.8.2.3-define-single-view-of-the-customer-for-the-organization/element.ts";
import { e1_2_8_2_4 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.2-design-customer-experience/1.2.8.2.4-define-a-vision-for-the-customer-experience/element.ts";
import { e1_2_8_2_5 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.2-design-customer-experience/1.2.8.2.5-validate-with-customers/element.ts";
import { e1_2_8_2_6 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.2-design-customer-experience/1.2.8.2.6-align-experience-with-brand-values-and-business-strategies/element.ts";
import { e1_2_8_2_7 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.2-design-customer-experience/1.2.8.2.7-develop-content-strategy/element.ts";
import { e1_2_8_3 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.3-design-customer-experience-support-structure/element.ts";
import { e1_2_8_3_1 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.3-design-customer-experience-support-structure/1.2.8.3.1-identify-required-capabilities/element.ts";
import { e1_2_8_3_2 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.3-design-customer-experience-support-structure/1.2.8.3.2-identify-impact-on-functional-processes/element.ts";
import { e1_2_8_4 } from "./1.2-develop-business-strategy/1.2.8-develop-customer-experience-strategy/1.2.8.4-develop-customer-experience-roadmap-to-develop-and-implement-defined-capabilities/element.ts";
import { e1_2_9 } from "./1.2-develop-business-strategy/1.2.9-communicate-strategies-internally-and-externally/element.ts";
import { e1_3 } from "./1.3-develop-and-measure-strategic-initiatives/element.ts";
import { e1_3_1 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.1-develop-strategic-initiatives/element.ts";
import { e1_3_1_1 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.1-develop-strategic-initiatives/1.3.1.1-identify-strategic-priorities/element.ts";
import { e1_3_1_2 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.1-develop-strategic-initiatives/1.3.1.2-develop-strategic-initiatives-based-on-business-customer-value/element.ts";
import { e1_3_1_3 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.1-develop-strategic-initiatives/1.3.1.3-review-with-stakeholders/element.ts";
import { e1_3_2 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.2-evaluate-strategic-initiatives/element.ts";
import { e1_3_2_1 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.2-evaluate-strategic-initiatives/1.3.2.1-determine-business-value-for-each-strategic-priority/element.ts";
import { e1_3_2_2 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.2-evaluate-strategic-initiatives/1.3.2.2-determine-the-customer-value-for-each-strategic-priority/element.ts";
import { e1_3_3 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.3-select-strategic-initiatives/element.ts";
import { e1_3_3_1 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.3-select-strategic-initiatives/1.3.3.1-prioritize-strategic-initiatives/element.ts";
import { e1_3_3_2 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.3-select-strategic-initiatives/1.3.3.2-communicate-strategic-initiatives-to-business-units-and-stakeholders/element.ts";
import { e1_3_4 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.4-establish-high-level-measures/element.ts";
import { e1_3_4_1 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.4-establish-high-level-measures/1.3.4.1-identify-business-value-drivers/element.ts";
import { e1_3_4_2 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.4-establish-high-level-measures/1.3.4.2-establish-baselines-for-business-value-drivers/element.ts";
import { e1_3_4_3 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.4-establish-high-level-measures/1.3.4.3-monitor-performance-against-baselines/element.ts";
import { e1_3_5 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.5-execute-strategic-initiatives/element.ts";
import { e1_3_6 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.6-review-execution-of-strategic-initiatives/element.ts";
import { e1_3_7 } from "./1.3-develop-and-measure-strategic-initiatives/1.3.7-refine-strategic-initiatives-and-project-plans-as-needed/element.ts";
import { e1_4 } from "./1.4-develop-and-maintain-business-models/element.ts";
import { e1_4_1 } from "./1.4-develop-and-maintain-business-models/1.4.1-develop-business-models/element.ts";
import { e1_4_1_1 } from "./1.4-develop-and-maintain-business-models/1.4.1-develop-business-models/1.4.1.1-assemble-business-model-information/element.ts";
import { e1_4_1_2 } from "./1.4-develop-and-maintain-business-models/1.4.1-develop-business-models/1.4.1.2-secure-appropriate-approvals/element.ts";
import { e1_4_1_3 } from "./1.4-develop-and-maintain-business-models/1.4.1-develop-business-models/1.4.1.3-identify-integration-points-with-existing-models/element.ts";
import { e1_4_1_4 } from "./1.4-develop-and-maintain-business-models/1.4.1-develop-business-models/1.4.1.4-adopt-the-business-model/element.ts";
import { e1_4_2 } from "./1.4-develop-and-maintain-business-models/1.4.2-maintain-business-models/element.ts";
import { e1_4_2_1 } from "./1.4-develop-and-maintain-business-models/1.4.2-maintain-business-models/1.4.2.1-establish-business-model-maintenance-parameters/element.ts";
import { e1_4_2_2 } from "./1.4-develop-and-maintain-business-models/1.4.2-maintain-business-models/1.4.2.2-accept-business-model-feedback-parameters/element.ts";
import { e1_4_2_3 } from "./1.4-develop-and-maintain-business-models/1.4.2-maintain-business-models/1.4.2.3-prioritize-and-manage-incoming-feedback/element.ts";
import { e1_4_2_4 } from "./1.4-develop-and-maintain-business-models/1.4.2-maintain-business-models/1.4.2.4-update-existing-models/element.ts";
import { e1_4_3 } from "./1.4-develop-and-maintain-business-models/1.4.3-establish-business-model-governance/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e1,
  e1_1,
  e1_1_1,
  e1_1_1_1,
  e1_1_1_2,
  e1_1_1_3,
  e1_1_1_4,
  e1_1_1_5,
  e1_1_1_6,
  e1_1_1_7,
  e1_1_1_8,
  e1_1_1_9,
  e1_1_1_10,
  e1_1_2,
  e1_1_2_1,
  e1_1_2_2,
  e1_1_2_3,
  e1_1_3,
  e1_1_3_1,
  e1_1_3_2,
  e1_1_3_3,
  e1_1_3_4,
  e1_1_3_5,
  e1_1_3_6,
  e1_1_4,
  e1_1_4_1,
  e1_1_4_2,
  e1_1_4_3,
  e1_1_5,
  e1_1_5_1,
  e1_1_5_2,
  e1_1_5_3,
  e1_1_5_3_1,
  e1_1_5_3_2,
  e1_1_5_3_3,
  e1_1_5_3_4,
  e1_2,
  e1_2_1,
  e1_2_1_1,
  e1_2_1_2,
  e1_2_1_3,
  e1_2_2,
  e1_2_2_1,
  e1_2_2_1_1,
  e1_2_2_2,
  e1_2_2_2_1,
  e1_2_2_2_2,
  e1_2_2_3,
  e1_2_2_4,
  e1_2_2_5,
  e1_2_2_6,
  e1_2_2_7,
  e1_2_2_8,
  e1_2_2_9,
  e1_2_2_10,
  e1_2_2_11,
  e1_2_3,
  e1_2_3_1,
  e1_2_3_2,
  e1_2_3_3,
  e1_2_3_4,
  e1_2_3_5,
  e1_2_3_6,
  e1_2_3_7,
  e1_2_4,
  e1_2_5,
  e1_2_5_1,
  e1_2_5_2,
  e1_2_5_3,
  e1_2_5_4,
  e1_2_5_5,
  e1_2_5_6,
  e1_2_5_7,
  e1_2_5_8,
  e1_2_6,
  e1_2_6_1,
  e1_2_6_2,
  e1_2_6_3,
  e1_2_7,
  e1_2_7_1,
  e1_2_7_2,
  e1_2_7_3,
  e1_2_8,
  e1_2_8_1,
  e1_2_8_1_1,
  e1_2_8_1_2,
  e1_2_8_1_3,
  e1_2_8_2,
  e1_2_8_2_1,
  e1_2_8_2_2,
  e1_2_8_2_3,
  e1_2_8_2_4,
  e1_2_8_2_5,
  e1_2_8_2_6,
  e1_2_8_2_7,
  e1_2_8_3,
  e1_2_8_3_1,
  e1_2_8_3_2,
  e1_2_8_4,
  e1_2_9,
  e1_3,
  e1_3_1,
  e1_3_1_1,
  e1_3_1_2,
  e1_3_1_3,
  e1_3_2,
  e1_3_2_1,
  e1_3_2_2,
  e1_3_3,
  e1_3_3_1,
  e1_3_3_2,
  e1_3_4,
  e1_3_4_1,
  e1_3_4_2,
  e1_3_4_3,
  e1_3_5,
  e1_3_6,
  e1_3_7,
  e1_4,
  e1_4_1,
  e1_4_1_1,
  e1_4_1_2,
  e1_4_1_3,
  e1_4_1_4,
  e1_4_2,
  e1_4_2_1,
  e1_4_2_2,
  e1_4_2_3,
  e1_4_2_4,
  e1_4_3,
];
