// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e13 } from "./element.ts";
import { e13_1 } from "./13.1-manage-business-processes/element.ts";
import { e13_1_1 } from "./13.1-manage-business-processes/13.1.1-establish-and-maintain-process-management-governance/element.ts";
import { e13_1_1_1 } from "./13.1-manage-business-processes/13.1.1-establish-and-maintain-process-management-governance/13.1.1.1-define-and-manage-governance-approach/element.ts";
import { e13_1_1_2 } from "./13.1-manage-business-processes/13.1.1-establish-and-maintain-process-management-governance/13.1.1.2-establish-and-maintain-process-tools-and-templates/element.ts";
import { e13_1_1_3 } from "./13.1-manage-business-processes/13.1.1-establish-and-maintain-process-management-governance/13.1.1.3-assign-and-support-process-ownership/element.ts";
import { e13_1_1_4 } from "./13.1-manage-business-processes/13.1.1-establish-and-maintain-process-management-governance/13.1.1.4-perform-process-governance-activities/element.ts";
import { e13_1_2 } from "./13.1-manage-business-processes/13.1.2-define-and-manage-process-frameworks/element.ts";
import { e13_1_2_1 } from "./13.1-manage-business-processes/13.1.2-define-and-manage-process-frameworks/13.1.2.1-establish-and-maintain-process-framework/element.ts";
import { e13_1_2_2 } from "./13.1-manage-business-processes/13.1.2-define-and-manage-process-frameworks/13.1.2.2-identify-cross-functional-processes/element.ts";
import { e13_1_3 } from "./13.1-manage-business-processes/13.1.3-define-processes/element.ts";
import { e13_1_3_1 } from "./13.1-manage-business-processes/13.1.3-define-processes/13.1.3.1-scope-processes/element.ts";
import { e13_1_3_2 } from "./13.1-manage-business-processes/13.1.3-define-processes/13.1.3.2-analyze-processes/element.ts";
import { e13_1_3_2_1 } from "./13.1-manage-business-processes/13.1.3-define-processes/13.1.3.2-analyze-processes/13.1.3.2.1-identify-published-best-practices/element.ts";
import { e13_1_3_3 } from "./13.1-manage-business-processes/13.1.3-define-processes/13.1.3.3-identify-and-denote-process-control-points/element.ts";
import { e13_1_3_4 } from "./13.1-manage-business-processes/13.1.3-define-processes/13.1.3.4-model-and-document-processes/element.ts";
import { e13_1_3_5 } from "./13.1-manage-business-processes/13.1.3-define-processes/13.1.3.5-publish-processes/element.ts";
import { e13_1_4 } from "./13.1-manage-business-processes/13.1.4-manage-process-performance/element.ts";
import { e13_1_4_1 } from "./13.1-manage-business-processes/13.1.4-manage-process-performance/13.1.4.1-provide-process-training/element.ts";
import { e13_1_4_2 } from "./13.1-manage-business-processes/13.1.4-manage-process-performance/13.1.4.2-support-process-execution/element.ts";
import { e13_1_4_3 } from "./13.1-manage-business-processes/13.1.4-manage-process-performance/13.1.4.3-measure-and-report-process-performance/element.ts";
import { e13_1_4_3_1 } from "./13.1-manage-business-processes/13.1.4-manage-process-performance/13.1.4.3-measure-and-report-process-performance/13.1.4.3.1-identify-additional-metrics-as-required/element.ts";
import { e13_1_5 } from "./13.1-manage-business-processes/13.1.5-improve-processes/element.ts";
import { e13_1_5_1 } from "./13.1-manage-business-processes/13.1.5-improve-processes/13.1.5.1-identify-and-select-improvement-opportunities/element.ts";
import { e13_1_5_2 } from "./13.1-manage-business-processes/13.1.5-improve-processes/13.1.5.2-select-process-improvement-methodology/element.ts";
import { e13_1_5_3 } from "./13.1-manage-business-processes/13.1.5-improve-processes/13.1.5.3-manage-improvement-projects/element.ts";
import { e13_1_5_4 } from "./13.1-manage-business-processes/13.1.5-improve-processes/13.1.5.4-perform-continuous-improvement-activities/element.ts";
import { e13_2 } from "./13.2-manage-portfolio-program-and-project/element.ts";
import { e13_2_1 } from "./13.2-manage-portfolio-program-and-project/13.2.1-manage-portfolio/element.ts";
import { e13_2_1_1 } from "./13.2-manage-portfolio-program-and-project/13.2.1-manage-portfolio/13.2.1.1-establish-portfolio-strategy/element.ts";
import { e13_2_1_2 } from "./13.2-manage-portfolio-program-and-project/13.2.1-manage-portfolio/13.2.1.2-define-portfolio-governance/element.ts";
import { e13_2_1_3 } from "./13.2-manage-portfolio-program-and-project/13.2.1-manage-portfolio/13.2.1.3-monitor-and-control-portfolio/element.ts";
import { e13_2_2 } from "./13.2-manage-portfolio-program-and-project/13.2.2-manage-programs/element.ts";
import { e13_2_2_1 } from "./13.2-manage-portfolio-program-and-project/13.2.2-manage-programs/13.2.2.1-establish-program-structure-and-approach/element.ts";
import { e13_2_2_2 } from "./13.2-manage-portfolio-program-and-project/13.2.2-manage-programs/13.2.2.2-manage-program-stakeholders-and-partners/element.ts";
import { e13_2_2_3 } from "./13.2-manage-portfolio-program-and-project/13.2.2-manage-programs/13.2.2.3-manage-program-execution/element.ts";
import { e13_2_2_4 } from "./13.2-manage-portfolio-program-and-project/13.2.2-manage-programs/13.2.2.4-review-and-report-program-performance/element.ts";
import { e13_2_3 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/element.ts";
import { e13_2_3_1 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.1-establish-project-scope/element.ts";
import { e13_2_3_1_1 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.1-establish-project-scope/13.2.3.1.1-identify-project-requirements-and-objectives/element.ts";
import { e13_2_3_1_2 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.1-establish-project-scope/13.2.3.1.2-identify-project-resource-requirements/element.ts";
import { e13_2_3_1_3 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.1-establish-project-scope/13.2.3.1.3-assess-culture-and-readiness-for-project-management-approach/element.ts";
import { e13_2_3_1_4 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.1-establish-project-scope/13.2.3.1.4-create-business-case/element.ts";
import { e13_2_3_1_5 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.1-establish-project-scope/13.2.3.1.5-develop-project-measures-and-indicators/element.ts";
import { e13_2_3_1_6 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.1-establish-project-scope/13.2.3.1.6-prioritize-and-select-projects-for-the-portfolio/element.ts";
import { e13_2_3_2 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.2-identify-appropriate-project-management-methodologies/element.ts";
import { e13_2_3_3 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.3-develop-project-plans/element.ts";
import { e13_2_3_3_1 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.3-develop-project-plans/13.2.3.3.1-define-roles-and-resources/element.ts";
import { e13_2_3_3_2 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.3-develop-project-plans/13.2.3.3.2-acquire-secure-project-resources/element.ts";
import { e13_2_3_3_3 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.3-develop-project-plans/13.2.3.3.3-identify-specific-it-requirements/element.ts";
import { e13_2_3_3_4 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.3-develop-project-plans/13.2.3.3.4-create-training-and-communication-plans/element.ts";
import { e13_2_3_3_5 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.3-develop-project-plans/13.2.3.3.5-design-recognition-and-reward-approaches/element.ts";
import { e13_2_3_3_6 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.3-develop-project-plans/13.2.3.3.6-design-and-plan-launch-of-project/element.ts";
import { e13_2_3_3_7 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.3-develop-project-plans/13.2.3.3.7-deploy-the-project/element.ts";
import { e13_2_3_4 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.4-execute-projects/element.ts";
import { e13_2_3_4_1 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.4-execute-projects/13.2.3.4.1-evaluate-impact-of-project-management-strategy-and-projects-on-measures-and-outcomes/element.ts";
import { e13_2_3_4_2 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.4-execute-projects/13.2.3.4.2-report-the-status-of-project/element.ts";
import { e13_2_3_4_3 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.4-execute-projects/13.2.3.4.3-manage-project-scope/element.ts";
import { e13_2_3_4_4 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.4-execute-projects/13.2.3.4.4-promote-and-sustain-activity-and-involvement/element.ts";
import { e13_2_3_4_5 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.4-execute-projects/13.2.3.4.5-conduct-project-reviews-with-program-managers-and-other-stakeholders/element.ts";
import { e13_2_3_4_6 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.4-execute-projects/13.2.3.4.6-realign-and-refresh-project-management-strategy-and-approaches/element.ts";
import { e13_2_3_4_7 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.4-execute-projects/13.2.3.4.7-adjust-project-plan-as-needed/element.ts";
import { e13_2_3_5 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.5-review-and-report-project-performance/element.ts";
import { e13_2_3_6 } from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/13.2.3.6-close-projects/element.ts";
import { e13_3 } from "./13.3-manage-enterprise-quality/element.ts";
import { e13_3_1 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/element.ts";
import { e13_3_1_1 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/13.3.1.1-define-critical-to-quality-characteristics/element.ts";
import { e13_3_1_2 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/13.3.1.2-define-preventive-quality-activities/element.ts";
import { e13_3_1_3 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/13.3.1.3-develop-quality-controls/element.ts";
import { e13_3_1_3_1 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/13.3.1.3-develop-quality-controls/13.3.1.3.1-define-process-steps-for-controls-or-integration-points/element.ts";
import { e13_3_1_3_2 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/13.3.1.3-develop-quality-controls/13.3.1.3.2-define-sampling-plan/element.ts";
import { e13_3_1_3_3 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/13.3.1.3-develop-quality-controls/13.3.1.3.3-identify-measurement-methods/element.ts";
import { e13_3_1_3_4 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/13.3.1.3-develop-quality-controls/13.3.1.3.4-define-required-competencies/element.ts";
import { e13_3_1_4 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/13.3.1.4-prove-capability-to-assess-compliance-with-requirements/element.ts";
import { e13_3_1_5 } from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/13.3.1.5-finalize-quality-plan/element.ts";
import { e13_3_2 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/element.ts";
import { e13_3_2_1 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/13.3.2.1-test-against-quality-plan/element.ts";
import { e13_3_2_1_1 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/13.3.2.1-test-against-quality-plan/13.3.2.1.1-conduct-test-and-collect-data/element.ts";
import { e13_3_2_1_2 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/13.3.2.1-test-against-quality-plan/13.3.2.1.2-record-result-s/element.ts";
import { e13_3_2_1_3 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/13.3.2.1-test-against-quality-plan/13.3.2.1.3-determine-disposition-of-result-s/element.ts";
import { e13_3_2_2 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/13.3.2.2-assess-results-of-tests/element.ts";
import { e13_3_2_2_1 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/13.3.2.2-assess-results-of-tests/13.3.2.2.1-assess-sample-significance/element.ts";
import { e13_3_2_2_2 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/13.3.2.2-assess-results-of-tests/13.3.2.2.2-summarize-result-s/element.ts";
import { e13_3_2_2_3 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/13.3.2.2-assess-results-of-tests/13.3.2.2.3-recommend-actions/element.ts";
import { e13_3_2_2_4 } from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/13.3.2.2-assess-results-of-tests/13.3.2.2.4-decide-next-steps/element.ts";
import { e13_3_3 } from "./13.3-manage-enterprise-quality/13.3.3-manage-non-conformance/element.ts";
import { e13_3_3_1 } from "./13.3-manage-enterprise-quality/13.3.3-manage-non-conformance/13.3.3.1-assess-potential-impact/element.ts";
import { e13_3_3_2 } from "./13.3-manage-enterprise-quality/13.3.3-manage-non-conformance/13.3.3.2-determine-immediate-action-s/element.ts";
import { e13_3_3_3 } from "./13.3-manage-enterprise-quality/13.3.3-manage-non-conformance/13.3.3.3-identify-root-cause-s/element.ts";
import { e13_3_3_4 } from "./13.3-manage-enterprise-quality/13.3.3-manage-non-conformance/13.3.3.4-take-corrective-or-preventative-action/element.ts";
import { e13_3_3_5 } from "./13.3-manage-enterprise-quality/13.3.3-manage-non-conformance/13.3.3.5-close-non-conformance/element.ts";
import { e13_3_4 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/element.ts";
import { e13_3_4_1 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.1-define-the-quality-strategy/element.ts";
import { e13_3_4_2 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.2-plan-and-deploy-the-eqms-scope-targets-and-goals/element.ts";
import { e13_3_4_3 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.3-identify-core-eqms-processes-controls-and-metrics/element.ts";
import { e13_3_4_4 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.4-develop-and-document-eqms-policies-procedures-standards-and-measures/element.ts";
import { e13_3_4_5 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.5-assess-the-eqms-performance/element.ts";
import { e13_3_4_6 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.6-create-environment-and-capability-for-eqms-improvement-s/element.ts";
import { e13_3_4_6_1 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.6-create-environment-and-capability-for-eqms-improvement-s/13.3.4.6.1-reward-quality-excellence/element.ts";
import { e13_3_4_6_2 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.6-create-environment-and-capability-for-eqms-improvement-s/13.3.4.6.2-create-and-maintain-quality-partnerships/element.ts";
import { e13_3_4_6_3 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.6-create-environment-and-capability-for-eqms-improvement-s/13.3.4.6.3-maintain-talent-capabilities-and-competencies/element.ts";
import { e13_3_4_6_4 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.6-create-environment-and-capability-for-eqms-improvement-s/13.3.4.6.4-incorporate-eqms-messaging-into-communication-channels/element.ts";
import { e13_3_4_6_5 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.6-create-environment-and-capability-for-eqms-improvement-s/13.3.4.6.5-assure-independent-eqms-management-access-to-appropriate-authority-in-the-organization/element.ts";
import { e13_3_4_6_6 } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.6-create-environment-and-capability-for-eqms-improvement-s/13.3.4.6.6-transfer-proven-eqms-methods/element.ts";
import { e13_4 } from "./13.4-manage-change/element.ts";
import { e13_4_1 } from "./13.4-manage-change/13.4.1-plan-for-change/element.ts";
import { e13_4_1_1 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.1-determine-stakeholders/element.ts";
import { e13_4_1_2 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.2-assess-readiness-for-change/element.ts";
import { e13_4_1_3 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.3-identify-change-champion-s/element.ts";
import { e13_4_1_4 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.4-form-design-team/element.ts";
import { e13_4_1_5 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.5-define-scope/element.ts";
import { e13_4_1_6 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.6-understand-current-state/element.ts";
import { e13_4_1_7 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.7-define-future-state/element.ts";
import { e13_4_1_8 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.8-conduct-organizational-risk-analysis/element.ts";
import { e13_4_1_9 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.9-assess-cultural-context/element.ts";
import { e13_4_1_10 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.10-identify-impacted-groups/element.ts";
import { e13_4_1_11 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.11-determine-degree-extent-of-impact/element.ts";
import { e13_4_1_12 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.12-establish-accountability-for-change-management/element.ts";
import { e13_4_1_13 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.13-identify-barriers-to-change/element.ts";
import { e13_4_1_14 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.14-determine-change-enablers/element.ts";
import { e13_4_1_15 } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.15-identify-resources-and-develop-measures/element.ts";
import { e13_4_2 } from "./13.4-manage-change/13.4.2-design-the-change/element.ts";
import { e13_4_2_1 } from "./13.4-manage-change/13.4.2-design-the-change/13.4.2.1-assess-connection-to-other-initiatives/element.ts";
import { e13_4_2_2 } from "./13.4-manage-change/13.4.2-design-the-change/13.4.2.2-develop-change-management-plans/element.ts";
import { e13_4_2_3 } from "./13.4-manage-change/13.4.2-design-the-change/13.4.2.3-develop-training-plan/element.ts";
import { e13_4_2_4 } from "./13.4-manage-change/13.4.2-design-the-change/13.4.2.4-develop-communication-plan/element.ts";
import { e13_4_2_5 } from "./13.4-manage-change/13.4.2-design-the-change/13.4.2.5-assign-change-champion-s/element.ts";
import { e13_4_2_6 } from "./13.4-manage-change/13.4.2-design-the-change/13.4.2.6-develop-rewards-incentives-plan/element.ts";
import { e13_4_2_7 } from "./13.4-manage-change/13.4.2-design-the-change/13.4.2.7-establish-change-adoption-measures/element.ts";
import { e13_4_2_8 } from "./13.4-manage-change/13.4.2-design-the-change/13.4.2.8-establish-clarify-new-roles/element.ts";
import { e13_4_2_9 } from "./13.4-manage-change/13.4.2-design-the-change/13.4.2.9-identify-budget-roles/element.ts";
import { e13_4_3 } from "./13.4-manage-change/13.4.3-implement-change/element.ts";
import { e13_4_3_1 } from "./13.4-manage-change/13.4.3-implement-change/13.4.3.1-create-commitment-for-improvement-change/element.ts";
import { e13_4_3_2 } from "./13.4-manage-change/13.4.3-implement-change/13.4.3.2-reengineer-business-processes-and-systems/element.ts";
import { e13_4_3_3 } from "./13.4-manage-change/13.4.3-implement-change/13.4.3.3-support-transition-to-new-roles-or-exit-strategies-for-incumbents/element.ts";
import { e13_4_3_4 } from "./13.4-manage-change/13.4.3-implement-change/13.4.3.4-monitor-change/element.ts";
import { e13_4_3_5 } from "./13.4-manage-change/13.4.3-implement-change/13.4.3.5-report-on-change/element.ts";
import { e13_4_4 } from "./13.4-manage-change/13.4.4-sustain-improvement/element.ts";
import { e13_4_4_1 } from "./13.4-manage-change/13.4.4-sustain-improvement/13.4.4.1-monitor-improved-process-performance/element.ts";
import { e13_4_4_2 } from "./13.4-manage-change/13.4.4-sustain-improvement/13.4.4.2-capture-and-reuse-lessons-learned-from-change-process/element.ts";
import { e13_4_4_3 } from "./13.4-manage-change/13.4.4-sustain-improvement/13.4.4.3-take-corrective-action-as-necessary/element.ts";
import { e13_5 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/element.ts";
import { e13_5_1 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/element.ts";
import { e13_5_1_1 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.1-develop-governance-model-with-roles-and-accountability/element.ts";
import { e13_5_1_2 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.2-define-roles-and-accountability-of-core-group-versus-operating-units/element.ts";
import { e13_5_1_3 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.3-develop-funding-models/element.ts";
import { e13_5_1_4 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.4-identify-links-to-key-initiatives/element.ts";
import { e13_5_1_5 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.5-develop-core-km-methodologies/element.ts";
import { e13_5_1_6 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.6-assess-it-needs-and-engage-it-function/element.ts";
import { e13_5_1_7 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.7-develop-training-and-communication-plans/element.ts";
import { e13_5_1_8 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.8-develop-change-management-approaches/element.ts";
import { e13_5_1_9 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.9-develop-strategic-measures-and-indicators/element.ts";
import { e13_5_2 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.2-assess-km-capabilities/element.ts";
import { e13_5_2_1 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.2-assess-km-capabilities/13.5.2.1-assess-maturity-of-existing-km-initiatives/element.ts";
import { e13_5_2_2 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.2-assess-km-capabilities/13.5.2.2-evaluate-existing-km-approaches/element.ts";
import { e13_5_2_3 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.2-assess-km-capabilities/13.5.2.3-identify-gaps-and-needs/element.ts";
import { e13_5_3 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.3-design-and-implement-km-capabilities/element.ts";
import { e13_5_3_1 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.3-design-and-implement-km-capabilities/13.5.3.1-develop-new-km-approaches/element.ts";
import { e13_5_3_2 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.3-design-and-implement-km-capabilities/13.5.3.2-design-resource-model-for-km-approaches/element.ts";
import { e13_5_3_3 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.3-design-and-implement-km-capabilities/13.5.3.3-implement-new-km-approaches/element.ts";
import { e13_5_3_4 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.3-design-and-implement-km-capabilities/13.5.3.4-leverage-and-enhance-it-for-km-approaches/element.ts";
import { e13_5_3_5 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.3-design-and-implement-km-capabilities/13.5.3.5-develop-measures/element.ts";
import { e13_5_4 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.4-evolve-and-sustain-km-capabilities/element.ts";
import { e13_5_4_1 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.4-evolve-and-sustain-km-capabilities/13.5.4.1-enhance-modify-existing-km-approaches/element.ts";
import { e13_5_4_2 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.4-evolve-and-sustain-km-capabilities/13.5.4.2-sustain-awareness-and-engagement/element.ts";
import { e13_5_4_3 } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.4-evolve-and-sustain-km-capabilities/13.5.4.3-expand-km-infrastructure-to-meet-demand/element.ts";
import { e13_6 } from "./13.6-manage-content/element.ts";
import { e13_6_1 } from "./13.6-manage-content/13.6.1-define-content-management-strategy/element.ts";
import { e13_6_1_1 } from "./13.6-manage-content/13.6.1-define-content-management-strategy/13.6.1.1-establish-content-management-objectives/element.ts";
import { e13_6_1_2 } from "./13.6-manage-content/13.6.1-define-content-management-strategy/13.6.1.2-develop-content-management-governance-model/element.ts";
import { e13_6_1_3 } from "./13.6-manage-content/13.6.1-define-content-management-strategy/13.6.1.3-develop-content-management-funding-models/element.ts";
import { e13_6_1_4 } from "./13.6-manage-content/13.6.1-define-content-management-strategy/13.6.1.4-develop-core-content-management-methodologies/element.ts";
import { e13_6_1_5 } from "./13.6-manage-content/13.6.1-define-content-management-strategy/13.6.1.5-assess-content-management-it-needs-and-engage-it-function/element.ts";
import { e13_6_1_6 } from "./13.6-manage-content/13.6.1-define-content-management-strategy/13.6.1.6-develop-content-management-training-and-communication-plans/element.ts";
import { e13_6_1_7 } from "./13.6-manage-content/13.6.1-define-content-management-strategy/13.6.1.7-develop-strategic-measures-and-indicators-for-content-management/element.ts";
import { e13_6_1_8 } from "./13.6-manage-content/13.6.1-define-content-management-strategy/13.6.1.8-manage-content-intelligence-and-insights/element.ts";
import { e13_6_2 } from "./13.6-manage-content/13.6.2-develop-and-manage-taxonomies/element.ts";
import { e13_6_2_1 } from "./13.6-manage-content/13.6.2-develop-and-manage-taxonomies/13.6.2.1-determine-content-management-requirements/element.ts";
import { e13_6_2_2 } from "./13.6-manage-content/13.6.2-develop-and-manage-taxonomies/13.6.2.2-define-content-taxonomies/element.ts";
import { e13_6_2_3 } from "./13.6-manage-content/13.6.2-develop-and-manage-taxonomies/13.6.2.3-define-file-naming-standards-and-tagging-requirements/element.ts";
import { e13_6_3 } from "./13.6-manage-content/13.6.3-define-content-systems-of-record-and-storage-requirements/element.ts";
import { e13_6_3_1 } from "./13.6-manage-content/13.6.3-define-content-systems-of-record-and-storage-requirements/13.6.3.1-define-content-access-controls/element.ts";
import { e13_6_3_2 } from "./13.6-manage-content/13.6.3-define-content-systems-of-record-and-storage-requirements/13.6.3.2-develop-content-audit-and-retention-requirements/element.ts";
import { e13_6_4 } from "./13.6-manage-content/13.6.4-manage-content-infrastructure/element.ts";
import { e13_6_4_1 } from "./13.6-manage-content/13.6.4-manage-content-infrastructure/13.6.4.1-set-up-and-maintain-systems-of-record-and-storage-locations/element.ts";
import { e13_6_4_2 } from "./13.6-manage-content/13.6.4-manage-content-infrastructure/13.6.4.2-implement-and-execute-content-administration-responsibilities/element.ts";
import { e13_6_4_3 } from "./13.6-manage-content/13.6.4-manage-content-infrastructure/13.6.4.3-audit-content-compliance/element.ts";
import { e13_6_4_4 } from "./13.6-manage-content/13.6.4-manage-content-infrastructure/13.6.4.4-plan-content-audits/element.ts";
import { e13_6_4_5 } from "./13.6-manage-content/13.6.4-manage-content-infrastructure/13.6.4.5-perform-content-audits/element.ts";
import { e13_6_4_6 } from "./13.6-manage-content/13.6.4-manage-content-infrastructure/13.6.4.6-track-content-non-compliance-resolution/element.ts";
import { e13_6_5 } from "./13.6-manage-content/13.6.5-develop-and-manage-content/element.ts";
import { e13_6_5_1 } from "./13.6-manage-content/13.6.5-develop-and-manage-content/13.6.5.1-identify-new-and-existing-content/element.ts";
import { e13_6_5_2 } from "./13.6-manage-content/13.6.5-develop-and-manage-content/13.6.5.2-identify-content-control-requirements/element.ts";
import { e13_6_5_3 } from "./13.6-manage-content/13.6.5-develop-and-manage-content/13.6.5.3-prepare-created-content/element.ts";
import { e13_6_5_4 } from "./13.6-manage-content/13.6.5-develop-and-manage-content/13.6.5.4-prepare-acquired-content/element.ts";
import { e13_6_5_5 } from "./13.6-manage-content/13.6.5-develop-and-manage-content/13.6.5.5-refine-content/element.ts";
import { e13_6_5_6 } from "./13.6-manage-content/13.6.5-develop-and-manage-content/13.6.5.6-enhance-and-adapt-content/element.ts";
import { e13_6_5_7 } from "./13.6-manage-content/13.6.5-develop-and-manage-content/13.6.5.7-perform-content-branding/element.ts";
import { e13_6_5_8 } from "./13.6-manage-content/13.6.5-develop-and-manage-content/13.6.5.8-execute-technical-edits-on-content/element.ts";
import { e13_6_6 } from "./13.6-manage-content/13.6.6-deliver-approved-content/element.ts";
import { e13_6_6_1 } from "./13.6-manage-content/13.6.6-deliver-approved-content/13.6.6.1-assess-and-approve-content/element.ts";
import { e13_6_6_2 } from "./13.6-manage-content/13.6.6-deliver-approved-content/13.6.6.2-publish-approved-content/element.ts";
import { e13_6_6_3 } from "./13.6-manage-content/13.6.6-deliver-approved-content/13.6.6.3-store-approved-content/element.ts";
import { e13_6_7 } from "./13.6-manage-content/13.6.7-control-delivered-content/element.ts";
import { e13_6_7_1 } from "./13.6-manage-content/13.6.7-control-delivered-content/13.6.7.1-evaluate-content/element.ts";
import { e13_6_7_2 } from "./13.6-manage-content/13.6.7-control-delivered-content/13.6.7.2-archive-content/element.ts";
import { e13_6_7_3 } from "./13.6-manage-content/13.6.7-control-delivered-content/13.6.7.3-delete-content/element.ts";
import { e13_7 } from "./13.7-measure-and-benchmark/element.ts";
import { e13_7_1 } from "./13.7-measure-and-benchmark/13.7.1-define-and-manage-organizational-performance-strategy/element.ts";
import { e13_7_1_1 } from "./13.7-measure-and-benchmark/13.7.1-define-and-manage-organizational-performance-strategy/13.7.1.1-define-enterprise-measurement-models/element.ts";
import { e13_7_1_2 } from "./13.7-measure-and-benchmark/13.7.1-define-and-manage-organizational-performance-strategy/13.7.1.2-maintain-enterprise-measurement-models/element.ts";
import { e13_7_2 } from "./13.7-measure-and-benchmark/13.7.2-benchmark-performance/element.ts";
import { e13_7_2_1 } from "./13.7-measure-and-benchmark/13.7.2-benchmark-performance/13.7.2.1-conduct-performance-assessments/element.ts";
import { e13_7_2_2 } from "./13.7-measure-and-benchmark/13.7.2-benchmark-performance/13.7.2.2-develop-benchmarking-capabilities/element.ts";
import { e13_7_2_3 } from "./13.7-measure-and-benchmark/13.7.2-benchmark-performance/13.7.2.3-conduct-internal-and-external-benchmarking/element.ts";
import { e13_7_2_4 } from "./13.7-measure-and-benchmark/13.7.2-benchmark-performance/13.7.2.4-conduct-gap-analysis/element.ts";
import { e13_7_2_5 } from "./13.7-measure-and-benchmark/13.7.2-benchmark-performance/13.7.2.5-establish-need-for-change/element.ts";
import { e13_7_3 } from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/element.ts";
import { e13_7_3_1 } from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/13.7.3.1-establish-performance-indicators-measures/element.ts";
import { e13_7_3_2 } from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/13.7.3.2-establish-monitoring-frequency/element.ts";
import { e13_7_3_3 } from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/13.7.3.3-collect-performance-data/element.ts";
import { e13_7_3_4 } from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/13.7.3.4-calculate-performance-measures/element.ts";
import { e13_7_3_5 } from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/13.7.3.5-identify-performance-trends/element.ts";
import { e13_7_3_6 } from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/13.7.3.6-analyze-performance/element.ts";
import { e13_7_3_7 } from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/13.7.3.7-prepare-performance-reports/element.ts";
import { e13_7_3_8 } from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/13.7.3.8-develop-performance-improvement-plan/element.ts";
import { e13_8 } from "./13.8-develop-manage-and-deliver-analytics/element.ts";
import { e13_8_1 } from "./13.8-develop-manage-and-deliver-analytics/13.8.1-identify-needs-from-stakeholders/element.ts";
import { e13_8_2 } from "./13.8-develop-manage-and-deliver-analytics/13.8.2-scope-analytics-project/element.ts";
import { e13_8_3 } from "./13.8-develop-manage-and-deliver-analytics/13.8.3-develop-and-manage-hypotheses/element.ts";
import { e13_8_4 } from "./13.8-develop-manage-and-deliver-analytics/13.8.4-collect-data/element.ts";
import { e13_8_5 } from "./13.8-develop-manage-and-deliver-analytics/13.8.5-prepare-data/element.ts";
import { e13_8_6 } from "./13.8-develop-manage-and-deliver-analytics/13.8.6-analyze-data/element.ts";
import { e13_8_7 } from "./13.8-develop-manage-and-deliver-analytics/13.8.7-create-data-models/element.ts";
import { e13_8_8 } from "./13.8-develop-manage-and-deliver-analytics/13.8.8-review-data-models-with-stakeholders/element.ts";
import { e13_8_9 } from "./13.8-develop-manage-and-deliver-analytics/13.8.9-refine-data-models/element.ts";
import { e13_8_10 } from "./13.8-develop-manage-and-deliver-analytics/13.8.10-report-on-analysis/element.ts";
import { e13_8_11 } from "./13.8-develop-manage-and-deliver-analytics/13.8.11-identify-remedial-actions/element.ts";
import { e13_9 } from "./13.9-manage-environmental-health-and-safety-ehs/element.ts";
import { e13_9_1 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.1-determine-environmental-health-and-safety-impacts/element.ts";
import { e13_9_1_1 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.1-determine-environmental-health-and-safety-impacts/13.9.1.1-evaluate-environmental-impact-of-products-services-and-operations/element.ts";
import { e13_9_1_2 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.1-determine-environmental-health-and-safety-impacts/13.9.1.2-conduct-health-and-safety-and-environmental-audits/element.ts";
import { e13_9_2 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.2-develop-ehs-program/element.ts";
import { e13_9_2_1 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.2-develop-ehs-program/13.9.2.1-identify-regulatory-and-stakeholder-requirements/element.ts";
import { e13_9_2_2 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.2-develop-ehs-program/13.9.2.2-assess-future-risks-and-opportunities/element.ts";
import { e13_9_2_3 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.2-develop-ehs-program/13.9.2.3-create-ehs-policy/element.ts";
import { e13_9_2_4 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.2-develop-ehs-program/13.9.2.4-record-and-manage-ehs-events/element.ts";
import { e13_9_3 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.3-monitor-and-manage-ehs-program/element.ts";
import { e13_9_3_1 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.3-monitor-and-manage-ehs-program/13.9.3.1-manage-ehs-costs-and-benefits/element.ts";
import { e13_9_3_2 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.3-monitor-and-manage-ehs-program/13.9.3.2-measure-and-report-ehs-performance/element.ts";
import { e13_9_3_3 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.3-monitor-and-manage-ehs-program/13.9.3.3-implement-emergency-response-program/element.ts";
import { e13_9_3_4 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.3-monitor-and-manage-ehs-program/13.9.3.4-implement-pollution-prevention-program/element.ts";
import { e13_9_3_5 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.3-monitor-and-manage-ehs-program/13.9.3.5-train-and-educate-functional-employees/element.ts";
import { e13_9_3_6 } from "./13.9-manage-environmental-health-and-safety-ehs/13.9.3-monitor-and-manage-ehs-program/13.9.3.6-provide-ehs-support/element.ts";
import { e13_10 } from "./13.10-manage-sustainability/element.ts";
import { e13_10_1 } from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/element.ts";
import { e13_10_1_1 } from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/13.10.1.1-identify-sustainability-requirements/element.ts";
import { e13_10_1_1_1 } from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/13.10.1.1-identify-sustainability-requirements/13.10.1.1.1-define-sustainability-disclosure-requirements/element.ts";
import { e13_10_1_1_2 } from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/13.10.1.1-identify-sustainability-requirements/13.10.1.1.2-define-sustainability-governance-requirements/element.ts";
import { e13_10_1_1_3 } from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/13.10.1.1-identify-sustainability-requirements/13.10.1.1.3-define-sustainability-functional-and-performance-requirements/element.ts";
import { e13_10_1_2 } from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/13.10.1.2-establish-sustainability-goals-objectives/element.ts";
import { e13_10_1_3 } from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/13.10.1.3-create-sustainability-policies/element.ts";
import { e13_10_1_4 } from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/13.10.1.4-define-sustainability-measures/element.ts";
import { e13_10_1_5 } from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/13.10.1.5-create-sustainability-plan-s/element.ts";
import { e13_10_2 } from "./13.10-manage-sustainability/13.10.2-manage-sustainability-capability/element.ts";
import { e13_10_2_1 } from "./13.10-manage-sustainability/13.10.2-manage-sustainability-capability/13.10.2.1-provide-sustainability-training/element.ts";
import { e13_10_2_2 } from "./13.10-manage-sustainability/13.10.2-manage-sustainability-capability/13.10.2.2-provide-sustainability-support/element.ts";
import { e13_10_2_3 } from "./13.10-manage-sustainability/13.10.2-manage-sustainability-capability/13.10.2.3-perform-sustainability-reporting/element.ts";
import { e13_10_2_3_1 } from "./13.10-manage-sustainability/13.10.2-manage-sustainability-capability/13.10.2.3-perform-sustainability-reporting/13.10.2.3.1-measure-sustainability-performance/element.ts";
import { e13_10_2_3_2 } from "./13.10-manage-sustainability/13.10.2-manage-sustainability-capability/13.10.2.3-perform-sustainability-reporting/13.10.2.3.2-prepare-sustainability-statements/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e13,
  e13_1,
  e13_1_1,
  e13_1_1_1,
  e13_1_1_2,
  e13_1_1_3,
  e13_1_1_4,
  e13_1_2,
  e13_1_2_1,
  e13_1_2_2,
  e13_1_3,
  e13_1_3_1,
  e13_1_3_2,
  e13_1_3_2_1,
  e13_1_3_3,
  e13_1_3_4,
  e13_1_3_5,
  e13_1_4,
  e13_1_4_1,
  e13_1_4_2,
  e13_1_4_3,
  e13_1_4_3_1,
  e13_1_5,
  e13_1_5_1,
  e13_1_5_2,
  e13_1_5_3,
  e13_1_5_4,
  e13_2,
  e13_2_1,
  e13_2_1_1,
  e13_2_1_2,
  e13_2_1_3,
  e13_2_2,
  e13_2_2_1,
  e13_2_2_2,
  e13_2_2_3,
  e13_2_2_4,
  e13_2_3,
  e13_2_3_1,
  e13_2_3_1_1,
  e13_2_3_1_2,
  e13_2_3_1_3,
  e13_2_3_1_4,
  e13_2_3_1_5,
  e13_2_3_1_6,
  e13_2_3_2,
  e13_2_3_3,
  e13_2_3_3_1,
  e13_2_3_3_2,
  e13_2_3_3_3,
  e13_2_3_3_4,
  e13_2_3_3_5,
  e13_2_3_3_6,
  e13_2_3_3_7,
  e13_2_3_4,
  e13_2_3_4_1,
  e13_2_3_4_2,
  e13_2_3_4_3,
  e13_2_3_4_4,
  e13_2_3_4_5,
  e13_2_3_4_6,
  e13_2_3_4_7,
  e13_2_3_5,
  e13_2_3_6,
  e13_3,
  e13_3_1,
  e13_3_1_1,
  e13_3_1_2,
  e13_3_1_3,
  e13_3_1_3_1,
  e13_3_1_3_2,
  e13_3_1_3_3,
  e13_3_1_3_4,
  e13_3_1_4,
  e13_3_1_5,
  e13_3_2,
  e13_3_2_1,
  e13_3_2_1_1,
  e13_3_2_1_2,
  e13_3_2_1_3,
  e13_3_2_2,
  e13_3_2_2_1,
  e13_3_2_2_2,
  e13_3_2_2_3,
  e13_3_2_2_4,
  e13_3_3,
  e13_3_3_1,
  e13_3_3_2,
  e13_3_3_3,
  e13_3_3_4,
  e13_3_3_5,
  e13_3_4,
  e13_3_4_1,
  e13_3_4_2,
  e13_3_4_3,
  e13_3_4_4,
  e13_3_4_5,
  e13_3_4_6,
  e13_3_4_6_1,
  e13_3_4_6_2,
  e13_3_4_6_3,
  e13_3_4_6_4,
  e13_3_4_6_5,
  e13_3_4_6_6,
  e13_4,
  e13_4_1,
  e13_4_1_1,
  e13_4_1_2,
  e13_4_1_3,
  e13_4_1_4,
  e13_4_1_5,
  e13_4_1_6,
  e13_4_1_7,
  e13_4_1_8,
  e13_4_1_9,
  e13_4_1_10,
  e13_4_1_11,
  e13_4_1_12,
  e13_4_1_13,
  e13_4_1_14,
  e13_4_1_15,
  e13_4_2,
  e13_4_2_1,
  e13_4_2_2,
  e13_4_2_3,
  e13_4_2_4,
  e13_4_2_5,
  e13_4_2_6,
  e13_4_2_7,
  e13_4_2_8,
  e13_4_2_9,
  e13_4_3,
  e13_4_3_1,
  e13_4_3_2,
  e13_4_3_3,
  e13_4_3_4,
  e13_4_3_5,
  e13_4_4,
  e13_4_4_1,
  e13_4_4_2,
  e13_4_4_3,
  e13_5,
  e13_5_1,
  e13_5_1_1,
  e13_5_1_2,
  e13_5_1_3,
  e13_5_1_4,
  e13_5_1_5,
  e13_5_1_6,
  e13_5_1_7,
  e13_5_1_8,
  e13_5_1_9,
  e13_5_2,
  e13_5_2_1,
  e13_5_2_2,
  e13_5_2_3,
  e13_5_3,
  e13_5_3_1,
  e13_5_3_2,
  e13_5_3_3,
  e13_5_3_4,
  e13_5_3_5,
  e13_5_4,
  e13_5_4_1,
  e13_5_4_2,
  e13_5_4_3,
  e13_6,
  e13_6_1,
  e13_6_1_1,
  e13_6_1_2,
  e13_6_1_3,
  e13_6_1_4,
  e13_6_1_5,
  e13_6_1_6,
  e13_6_1_7,
  e13_6_1_8,
  e13_6_2,
  e13_6_2_1,
  e13_6_2_2,
  e13_6_2_3,
  e13_6_3,
  e13_6_3_1,
  e13_6_3_2,
  e13_6_4,
  e13_6_4_1,
  e13_6_4_2,
  e13_6_4_3,
  e13_6_4_4,
  e13_6_4_5,
  e13_6_4_6,
  e13_6_5,
  e13_6_5_1,
  e13_6_5_2,
  e13_6_5_3,
  e13_6_5_4,
  e13_6_5_5,
  e13_6_5_6,
  e13_6_5_7,
  e13_6_5_8,
  e13_6_6,
  e13_6_6_1,
  e13_6_6_2,
  e13_6_6_3,
  e13_6_7,
  e13_6_7_1,
  e13_6_7_2,
  e13_6_7_3,
  e13_7,
  e13_7_1,
  e13_7_1_1,
  e13_7_1_2,
  e13_7_2,
  e13_7_2_1,
  e13_7_2_2,
  e13_7_2_3,
  e13_7_2_4,
  e13_7_2_5,
  e13_7_3,
  e13_7_3_1,
  e13_7_3_2,
  e13_7_3_3,
  e13_7_3_4,
  e13_7_3_5,
  e13_7_3_6,
  e13_7_3_7,
  e13_7_3_8,
  e13_8,
  e13_8_1,
  e13_8_2,
  e13_8_3,
  e13_8_4,
  e13_8_5,
  e13_8_6,
  e13_8_7,
  e13_8_8,
  e13_8_9,
  e13_8_10,
  e13_8_11,
  e13_9,
  e13_9_1,
  e13_9_1_1,
  e13_9_1_2,
  e13_9_2,
  e13_9_2_1,
  e13_9_2_2,
  e13_9_2_3,
  e13_9_2_4,
  e13_9_3,
  e13_9_3_1,
  e13_9_3_2,
  e13_9_3_3,
  e13_9_3_4,
  e13_9_3_5,
  e13_9_3_6,
  e13_10,
  e13_10_1,
  e13_10_1_1,
  e13_10_1_1_1,
  e13_10_1_1_2,
  e13_10_1_1_3,
  e13_10_1_2,
  e13_10_1_3,
  e13_10_1_4,
  e13_10_1_5,
  e13_10_2,
  e13_10_2_1,
  e13_10_2_2,
  e13_10_2_3,
  e13_10_2_3_1,
  e13_10_2_3_2,
];
