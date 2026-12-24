// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e7 } from "./element.ts";
import { e7_1 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/element.ts";
import { e7_1_1 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/element.ts";
import { e7_1_1_1 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.1-identify-strategic-hr-needs/element.ts";
import { e7_1_1_2 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.2-define-hr-and-business-function-roles-and-accountability/element.ts";
import { e7_1_1_3 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.3-determine-hr-function-roles-and-structure/element.ts";
import { e7_1_1_4 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.4-determine-hr-delivery-model/element.ts";
import { e7_1_1_5 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.5-determine-hr-costs/element.ts";
import { e7_1_1_6 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.6-establish-hr-measures/element.ts";
import { e7_1_1_7 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.7-communicate-hr-strategies/element.ts";
import { e7_1_1_8 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.8-develop-strategy-for-hr-systems-technologies-tools/element.ts";
import { e7_1_1_9 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.9-manage-employer-branding/element.ts";
import { e7_1_1_10 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.10-design-the-employee-experience/element.ts";
import { e7_1_2 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/element.ts";
import { e7_1_2_1 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.1-perform-strategic-workforce-planning/element.ts";
import { e7_1_2_1_1 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.1-perform-strategic-workforce-planning/7.1.2.1.1-develop-and-manage-strategic-workforce-planning-framework/element.ts";
import { e7_1_2_1_2 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.1-perform-strategic-workforce-planning/7.1.2.1.2-perform-business-unit-workforce-planning/element.ts";
import { e7_1_2_1_3 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.1-perform-strategic-workforce-planning/7.1.2.1.3-advise-business-in-implementing-strategic-workforce-planning/element.ts";
import { e7_1_2_1_4 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.1-perform-strategic-workforce-planning/7.1.2.1.4-partner-with-the-business-to-execute-workforce-plan/element.ts";
import { e7_1_2_1_5 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.1-perform-strategic-workforce-planning/7.1.2.1.5-monitor-and-adjust-strategic-workforce-plan/element.ts";
import { e7_1_2_2 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.2-develop-total-compensation-and-rewards-strategy/element.ts";
import { e7_1_2_2_1 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.2-develop-total-compensation-and-rewards-strategy/7.1.2.2.1-establish-wages-salaries-and-benefits-strategy/element.ts";
import { e7_1_2_2_2 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.2-develop-total-compensation-and-rewards-strategy/7.1.2.2.2-establish-incentive-strategy/element.ts";
import { e7_1_2_2_3 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.2-develop-total-compensation-and-rewards-strategy/7.1.2.2.3-establish-a-severance-pay-strategy/element.ts";
import { e7_1_2_3 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.3-develop-succession-plan/element.ts";
import { e7_1_2_4 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.4-develop-high-performers-leadership-programs/element.ts";
import { e7_1_2_5 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.5-develop-diversity-equity-and-inclusion-plan/element.ts";
import { e7_1_2_6 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.6-implement-diversity-equity-and-inclusion-plan/element.ts";
import { e7_1_2_7 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.7-design-talent-acquisition-program/element.ts";
import { e7_1_2_8 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.8-design-talent-development-program/element.ts";
import { e7_1_2_9 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.9-develop-other-hr-programs/element.ts";
import { e7_1_2_10 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.10-develop-hr-policies/element.ts";
import { e7_1_2_11 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.11-administer-hr-policies/element.ts";
import { e7_1_2_12 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.12-plan-employee-benefits/element.ts";
import { e7_1_2_13 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.13-develop-workforce-strategy-models/element.ts";
import { e7_1_2_14 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.14-implement-workforce-strategy-models/element.ts";
import { e7_1_2_15 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.15-manage-job-families/element.ts";
import { e7_1_2_16 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.16-develop-and-maintain-job-descriptions/element.ts";
import { e7_1_3 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.3-monitor-and-update-hr-strategies-plans-and-policies/element.ts";
import { e7_1_3_1 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.3-monitor-and-update-hr-strategies-plans-and-policies/7.1.3.1-measure-realization-of-hr-objectives/element.ts";
import { e7_1_3_2 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.3-monitor-and-update-hr-strategies-plans-and-policies/7.1.3.2-measure-contribution-of-hr-to-business-strategy/element.ts";
import { e7_1_3_3 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.3-monitor-and-update-hr-strategies-plans-and-policies/7.1.3.3-communicate-hr-plans-and-provide-updates-to-stakeholders/element.ts";
import { e7_1_3_4 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.3-monitor-and-update-hr-strategies-plans-and-policies/7.1.3.4-review-and-revise-hr-plans/element.ts";
import { e7_1_4 } from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.4-develop-competency-management-models/element.ts";
import { e7_2 } from "./7.2-recruit-source-and-select-employees/element.ts";
import { e7_2_1 } from "./7.2-recruit-source-and-select-employees/7.2.1-manage-employee-requisitions/element.ts";
import { e7_2_1_1 } from "./7.2-recruit-source-and-select-employees/7.2.1-manage-employee-requisitions/7.2.1.1-align-staffing-plan-to-work-force-plan-and-business-unit-strategies-resource-needs/element.ts";
import { e7_2_1_2 } from "./7.2-recruit-source-and-select-employees/7.2.1-manage-employee-requisitions/7.2.1.2-open-job-requisitions/element.ts";
import { e7_2_1_3 } from "./7.2-recruit-source-and-select-employees/7.2.1-manage-employee-requisitions/7.2.1.3-approve-job-requisition/element.ts";
import { e7_2_1_4 } from "./7.2-recruit-source-and-select-employees/7.2.1-manage-employee-requisitions/7.2.1.4-post-job-requisitions/element.ts";
import { e7_2_1_5 } from "./7.2-recruit-source-and-select-employees/7.2.1-manage-employee-requisitions/7.2.1.5-modify-job-requisitions/element.ts";
import { e7_2_1_6 } from "./7.2-recruit-source-and-select-employees/7.2.1-manage-employee-requisitions/7.2.1.6-notify-hiring-manager/element.ts";
import { e7_2_1_7 } from "./7.2-recruit-source-and-select-employees/7.2.1-manage-employee-requisitions/7.2.1.7-manage-requisition-dates/element.ts";
import { e7_2_2 } from "./7.2-recruit-source-and-select-employees/7.2.2-recruit-source-candidates/element.ts";
import { e7_2_2_1 } from "./7.2-recruit-source-and-select-employees/7.2.2-recruit-source-candidates/7.2.2.1-determine-recruitment-methods-and-channels/element.ts";
import { e7_2_2_2 } from "./7.2-recruit-source-and-select-employees/7.2.2-recruit-source-candidates/7.2.2.2-perform-recruiting-activities-events/element.ts";
import { e7_2_2_3 } from "./7.2-recruit-source-and-select-employees/7.2.2-recruit-source-candidates/7.2.2.3-develop-and-maintain-candidate-pool/element.ts";
import { e7_2_2_4 } from "./7.2-recruit-source-and-select-employees/7.2.2-recruit-source-candidates/7.2.2.4-manage-recruitment-vendors/element.ts";
import { e7_2_2_5 } from "./7.2-recruit-source-and-select-employees/7.2.2-recruit-source-candidates/7.2.2.5-manage-employee-referral-programs/element.ts";
import { e7_2_2_6 } from "./7.2-recruit-source-and-select-employees/7.2.2-recruit-source-candidates/7.2.2.6-manage-recruitment-channels/element.ts";
import { e7_2_3 } from "./7.2-recruit-source-and-select-employees/7.2.3-screen-and-select-candidates/element.ts";
import { e7_2_3_1 } from "./7.2-recruit-source-and-select-employees/7.2.3-screen-and-select-candidates/7.2.3.1-identify-and-deploy-candidate-selection-tools/element.ts";
import { e7_2_3_2 } from "./7.2-recruit-source-and-select-employees/7.2.3-screen-and-select-candidates/7.2.3.2-interview-candidates/element.ts";
import { e7_2_3_3 } from "./7.2-recruit-source-and-select-employees/7.2.3-screen-and-select-candidates/7.2.3.3-test-candidates/element.ts";
import { e7_2_3_4 } from "./7.2-recruit-source-and-select-employees/7.2.3-screen-and-select-candidates/7.2.3.4-select-and-reject-candidates/element.ts";
import { e7_2_4 } from "./7.2-recruit-source-and-select-employees/7.2.4-manage-new-hire-re-hire/element.ts";
import { e7_2_4_1 } from "./7.2-recruit-source-and-select-employees/7.2.4-manage-new-hire-re-hire/7.2.4.1-draw-up-and-make-offer/element.ts";
import { e7_2_4_2 } from "./7.2-recruit-source-and-select-employees/7.2.4-manage-new-hire-re-hire/7.2.4.2-negotiate-offer/element.ts";
import { e7_2_4_3 } from "./7.2-recruit-source-and-select-employees/7.2.4-manage-new-hire-re-hire/7.2.4.3-hire-candidate/element.ts";
import { e7_2_5 } from "./7.2-recruit-source-and-select-employees/7.2.5-manage-applicant-information/element.ts";
import { e7_2_5_1 } from "./7.2-recruit-source-and-select-employees/7.2.5-manage-applicant-information/7.2.5.1-obtain-candidate-background-information/element.ts";
import { e7_2_5_2 } from "./7.2-recruit-source-and-select-employees/7.2.5-manage-applicant-information/7.2.5.2-create-applicant-record/element.ts";
import { e7_2_5_3 } from "./7.2-recruit-source-and-select-employees/7.2.5-manage-applicant-information/7.2.5.3-manage-track-applicant-data/element.ts";
import { e7_2_5_3_1 } from "./7.2-recruit-source-and-select-employees/7.2.5-manage-applicant-information/7.2.5.3-manage-track-applicant-data/7.2.5.3.1-complete-position-classification-and-level-of-experience/element.ts";
import { e7_2_5_4 } from "./7.2-recruit-source-and-select-employees/7.2.5-manage-applicant-information/7.2.5.4-archive-and-retain-records-of-non-hires/element.ts";
import { e7_3 } from "./7.3-manage-employee-onboarding-training-and-development/element.ts";
import { e7_3_1 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.1-manage-employee-onboarding/element.ts";
import { e7_3_1_1 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.1-manage-employee-onboarding/7.3.1.1-develop-employee-onboarding-program/element.ts";
import { e7_3_1_2 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.1-manage-employee-onboarding/7.3.1.2-implement-employee-onboarding-program/element.ts";
import { e7_3_1_3 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.1-manage-employee-onboarding/7.3.1.3-monitor-and-update-employee-onboarding-program/element.ts";
import { e7_3_2 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.2-manage-employee-performance/element.ts";
import { e7_3_2_1 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.2-manage-employee-performance/7.3.2.1-define-employee-performance-objectives/element.ts";
import { e7_3_2_2 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.2-manage-employee-performance/7.3.2.2-review-employee-performance/element.ts";
import { e7_3_2_3 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.2-manage-employee-performance/7.3.2.3-document-employee-performance/element.ts";
import { e7_3_2_4 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.2-manage-employee-performance/7.3.2.4-monitor-and-update-performance-program/element.ts";
import { e7_3_3 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.3-manage-employee-career-development/element.ts";
import { e7_3_3_1 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.3-manage-employee-career-development/7.3.3.1-define-employee-development-guidelines/element.ts";
import { e7_3_3_2 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.3-manage-employee-career-development/7.3.3.2-develop-employee-career-plans-and-career-paths/element.ts";
import { e7_3_3_3 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.3-manage-employee-career-development/7.3.3.3-manage-employee-skill-and-competency-development/element.ts";
import { e7_3_3_4 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.3-manage-employee-career-development/7.3.3.4-establish-succession-plans/element.ts";
import { e7_3_3_4_1 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.3-manage-employee-career-development/7.3.3.4-establish-succession-plans/7.3.3.4.1-identify-critical-roles/element.ts";
import { e7_3_3_4_2 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.3-manage-employee-career-development/7.3.3.4-establish-succession-plans/7.3.3.4.2-select-potential-successors/element.ts";
import { e7_3_3_4_3 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.3-manage-employee-career-development/7.3.3.4-establish-succession-plans/7.3.3.4.3-develop-and-implement-individual-succession-plans/element.ts";
import { e7_3_3_4_4 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.3-manage-employee-career-development/7.3.3.4-establish-succession-plans/7.3.3.4.4-review-and-update-succession-plans/element.ts";
import { e7_3_4 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/element.ts";
import { e7_3_4_1 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.1-align-organizational-development-needs-to-employees/element.ts";
import { e7_3_4_2 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.2-define-employee-competencies-and-skills/element.ts";
import { e7_3_4_3 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.3-align-learning-programs-with-competencies-and-skills/element.ts";
import { e7_3_4_4 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.4-establish-training-needs-by-analysis-of-required-and-available-skills/element.ts";
import { e7_3_4_5 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.5-develop-conduct-and-manage-employee-and-or-management-training-programs/element.ts";
import { e7_3_4_6 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.6-manage-examinations-and-certifications/element.ts";
import { e7_3_4_6_1 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.6-manage-examinations-and-certifications/7.3.4.6.1-liaise-with-external-certification-authorities/element.ts";
import { e7_3_4_6_2 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.6-manage-examinations-and-certifications/7.3.4.6.2-administer-certification-tests/element.ts";
import { e7_3_4_6_3 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.6-manage-examinations-and-certifications/7.3.4.6.3-appraise-experience-qualifications/element.ts";
import { e7_3_4_6_4 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.6-manage-examinations-and-certifications/7.3.4.6.4-administer-certificate-issue-and-maintenance/element.ts";
import { e7_3_4_7 } from "./7.3-manage-employee-onboarding-training-and-development/7.3.4-develop-and-train-employees/7.3.4.7-monitor-and-evaluate-learning-programs/element.ts";
import { e7_4 } from "./7.4-manage-employee-relations/element.ts";
import { e7_4_1 } from "./7.4-manage-employee-relations/7.4.1-manage-labor-relations/element.ts";
import { e7_4_2 } from "./7.4-manage-employee-relations/7.4.2-manage-collective-bargaining-process/element.ts";
import { e7_4_3 } from "./7.4-manage-employee-relations/7.4.3-manage-labor-management-partnerships/element.ts";
import { e7_4_4 } from "./7.4-manage-employee-relations/7.4.4-manage-employee-grievances/element.ts";
import { e7_4_5 } from "./7.4-manage-employee-relations/7.4.5-monitor-legal-and-regulatory-environment/element.ts";
import { e7_5 } from "./7.5-reward-and-retain-employees/element.ts";
import { e7_5_1 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/element.ts";
import { e7_5_1_1 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/7.5.1.1-develop-salary-compensation-structure-and-plan/element.ts";
import { e7_5_1_2 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/7.5.1.2-develop-benefits-and-rewards-plan/element.ts";
import { e7_5_1_3 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/7.5.1.3-perform-competitive-analysis-of-benefits-and-rewards/element.ts";
import { e7_5_1_4 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/7.5.1.4-identify-compensation-requirements-based-on-financial-benefits-and-hr-policies/element.ts";
import { e7_5_1_5 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/7.5.1.5-administer-compensation-and-rewards-to-employees/element.ts";
import { e7_5_1_6 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/7.5.1.6-reward-and-motivate-employees/element.ts";
import { e7_5_1_7 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/7.5.1.7-review-engagement-and-retention-indicators/element.ts";
import { e7_5_1_8 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/7.5.1.8-review-compensation-plan/element.ts";
import { e7_5_1_9 } from "./7.5-reward-and-retain-employees/7.5.1-develop-and-manage-reward-recognition-and-motivation-programs/7.5.1.9-review-benefits-and-rewards-plan/element.ts";
import { e7_5_2 } from "./7.5-reward-and-retain-employees/7.5.2-manage-and-administer-benefits/element.ts";
import { e7_5_2_1 } from "./7.5-reward-and-retain-employees/7.5.2-manage-and-administer-benefits/7.5.2.1-deliver-employee-benefits-program/element.ts";
import { e7_5_2_2 } from "./7.5-reward-and-retain-employees/7.5.2-manage-and-administer-benefits/7.5.2.2-administer-benefit-enrollment/element.ts";
import { e7_5_2_3 } from "./7.5-reward-and-retain-employees/7.5.2-manage-and-administer-benefits/7.5.2.3-process-benefits-claims/element.ts";
import { e7_5_2_4 } from "./7.5-reward-and-retain-employees/7.5.2-manage-and-administer-benefits/7.5.2.4-perform-benefit-reconciliation/element.ts";
import { e7_5_3 } from "./7.5-reward-and-retain-employees/7.5.3-manage-employee-assistance-and-retention/element.ts";
import { e7_5_3_1 } from "./7.5-reward-and-retain-employees/7.5.3-manage-employee-assistance-and-retention/7.5.3.1-deliver-programs-to-support-work-life-balance-for-employees/element.ts";
import { e7_5_3_1_1 } from "./7.5-reward-and-retain-employees/7.5.3-manage-employee-assistance-and-retention/7.5.3.1-deliver-programs-to-support-work-life-balance-for-employees/7.5.3.1.1-manage-flexible-working/element.ts";
import { e7_5_3_1_2 } from "./7.5-reward-and-retain-employees/7.5.3-manage-employee-assistance-and-retention/7.5.3.1-deliver-programs-to-support-work-life-balance-for-employees/7.5.3.1.2-manage-transportation-programs-and-services/element.ts";
import { e7_5_3_2 } from "./7.5-reward-and-retain-employees/7.5.3-manage-employee-assistance-and-retention/7.5.3.2-develop-employee-and-family-support-systems/element.ts";
import { e7_5_4 } from "./7.5-reward-and-retain-employees/7.5.4-administer-payroll/element.ts";
import { e7_5_5 } from "./7.5-reward-and-retain-employees/7.5.5-manage-collect-employee-suggestions-and-perform-employee-research/element.ts";
import { e7_6 } from "./7.6-redeploy-and-retire-employees/element.ts";
import { e7_6_1 } from "./7.6-redeploy-and-retire-employees/7.6.1-manage-promotion-and-demotion-process/element.ts";
import { e7_6_2 } from "./7.6-redeploy-and-retire-employees/7.6.2-manage-separation/element.ts";
import { e7_6_2_1 } from "./7.6-redeploy-and-retire-employees/7.6.2-manage-separation/7.6.2.1-manage-retirement/element.ts";
import { e7_6_2_2 } from "./7.6-redeploy-and-retire-employees/7.6.2-manage-separation/7.6.2.2-manage-leave-of-absence/element.ts";
import { e7_6_2_3 } from "./7.6-redeploy-and-retire-employees/7.6.2-manage-separation/7.6.2.3-manage-offboarding/element.ts";
import { e7_6_2_4 } from "./7.6-redeploy-and-retire-employees/7.6.2-manage-separation/7.6.2.4-develop-and-implement-employee-outplacement/element.ts";
import { e7_6_3 } from "./7.6-redeploy-and-retire-employees/7.6.3-relocate-employees-and-manage-assignments/element.ts";
import { e7_6_3_1 } from "./7.6-redeploy-and-retire-employees/7.6.3-relocate-employees-and-manage-assignments/7.6.3.1-manage-expatriates/element.ts";
import { e7_7 } from "./7.7-manage-employee-information-and-analytics/element.ts";
import { e7_7_1 } from "./7.7-manage-employee-information-and-analytics/7.7.1-manage-reporting-processes/element.ts";
import { e7_7_2 } from "./7.7-manage-employee-information-and-analytics/7.7.2-manage-employee-inquiry-process/element.ts";
import { e7_7_3 } from "./7.7-manage-employee-information-and-analytics/7.7.3-manage-and-maintain-employee-data/element.ts";
import { e7_7_4 } from "./7.7-manage-employee-information-and-analytics/7.7.4-manage-human-resource-information-systems/element.ts";
import { e7_7_5 } from "./7.7-manage-employee-information-and-analytics/7.7.5-develop-and-manage-employee-measures/element.ts";
import { e7_7_6 } from "./7.7-manage-employee-information-and-analytics/7.7.6-develop-and-manage-time-and-attendance-systems/element.ts";
import { e7_7_7 } from "./7.7-manage-employee-information-and-analytics/7.7.7-develop-workforce-analytics/element.ts";
import { e7_7_7_1 } from "./7.7-manage-employee-information-and-analytics/7.7.7-develop-workforce-analytics/7.7.7.1-determine-stakeholder-requirements/element.ts";
import { e7_7_7_2 } from "./7.7-manage-employee-information-and-analytics/7.7.7-develop-workforce-analytics/7.7.7.2-identify-research-questions/element.ts";
import { e7_7_7_3 } from "./7.7-manage-employee-information-and-analytics/7.7.7-develop-workforce-analytics/7.7.7.3-select-workforce-analysis-methodology/element.ts";
import { e7_7_7_4 } from "./7.7-manage-employee-information-and-analytics/7.7.7-develop-workforce-analytics/7.7.7.4-identify-workforce-data-sources/element.ts";
import { e7_7_7_5 } from "./7.7-manage-employee-information-and-analytics/7.7.7-develop-workforce-analytics/7.7.7.5-gather-workforce-data/element.ts";
import { e7_7_8 } from "./7.7-manage-employee-information-and-analytics/7.7.8-implement-workforce-analytics/element.ts";
import { e7_7_8_1 } from "./7.7-manage-employee-information-and-analytics/7.7.8-implement-workforce-analytics/7.7.8.1-transform-workforce-analysis-data/element.ts";
import { e7_7_8_2 } from "./7.7-manage-employee-information-and-analytics/7.7.8-implement-workforce-analytics/7.7.8.2-develop-insights-into-workforce-analytics-outcomes/element.ts";
import { e7_7_8_3 } from "./7.7-manage-employee-information-and-analytics/7.7.8-implement-workforce-analytics/7.7.8.3-communicate-workforce-analysis-outcomes/element.ts";
import { e7_7_9 } from "./7.7-manage-employee-information-and-analytics/7.7.9-manage-collect-employee-suggestions-and-perform-employee-research/element.ts";
import { e7_8 } from "./7.8-manage-employee-communication/element.ts";
import { e7_8_1 } from "./7.8-manage-employee-communication/7.8.1-develop-employee-communication-plan/element.ts";
import { e7_8_2 } from "./7.8-manage-employee-communication/7.8.2-conduct-employee-engagement-surveys/element.ts";
import { e7_8_3 } from "./7.8-manage-employee-communication/7.8.3-deliver-employee-communications/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e7,
  e7_1,
  e7_1_1,
  e7_1_1_1,
  e7_1_1_2,
  e7_1_1_3,
  e7_1_1_4,
  e7_1_1_5,
  e7_1_1_6,
  e7_1_1_7,
  e7_1_1_8,
  e7_1_1_9,
  e7_1_1_10,
  e7_1_2,
  e7_1_2_1,
  e7_1_2_1_1,
  e7_1_2_1_2,
  e7_1_2_1_3,
  e7_1_2_1_4,
  e7_1_2_1_5,
  e7_1_2_2,
  e7_1_2_2_1,
  e7_1_2_2_2,
  e7_1_2_2_3,
  e7_1_2_3,
  e7_1_2_4,
  e7_1_2_5,
  e7_1_2_6,
  e7_1_2_7,
  e7_1_2_8,
  e7_1_2_9,
  e7_1_2_10,
  e7_1_2_11,
  e7_1_2_12,
  e7_1_2_13,
  e7_1_2_14,
  e7_1_2_15,
  e7_1_2_16,
  e7_1_3,
  e7_1_3_1,
  e7_1_3_2,
  e7_1_3_3,
  e7_1_3_4,
  e7_1_4,
  e7_2,
  e7_2_1,
  e7_2_1_1,
  e7_2_1_2,
  e7_2_1_3,
  e7_2_1_4,
  e7_2_1_5,
  e7_2_1_6,
  e7_2_1_7,
  e7_2_2,
  e7_2_2_1,
  e7_2_2_2,
  e7_2_2_3,
  e7_2_2_4,
  e7_2_2_5,
  e7_2_2_6,
  e7_2_3,
  e7_2_3_1,
  e7_2_3_2,
  e7_2_3_3,
  e7_2_3_4,
  e7_2_4,
  e7_2_4_1,
  e7_2_4_2,
  e7_2_4_3,
  e7_2_5,
  e7_2_5_1,
  e7_2_5_2,
  e7_2_5_3,
  e7_2_5_3_1,
  e7_2_5_4,
  e7_3,
  e7_3_1,
  e7_3_1_1,
  e7_3_1_2,
  e7_3_1_3,
  e7_3_2,
  e7_3_2_1,
  e7_3_2_2,
  e7_3_2_3,
  e7_3_2_4,
  e7_3_3,
  e7_3_3_1,
  e7_3_3_2,
  e7_3_3_3,
  e7_3_3_4,
  e7_3_3_4_1,
  e7_3_3_4_2,
  e7_3_3_4_3,
  e7_3_3_4_4,
  e7_3_4,
  e7_3_4_1,
  e7_3_4_2,
  e7_3_4_3,
  e7_3_4_4,
  e7_3_4_5,
  e7_3_4_6,
  e7_3_4_6_1,
  e7_3_4_6_2,
  e7_3_4_6_3,
  e7_3_4_6_4,
  e7_3_4_7,
  e7_4,
  e7_4_1,
  e7_4_2,
  e7_4_3,
  e7_4_4,
  e7_4_5,
  e7_5,
  e7_5_1,
  e7_5_1_1,
  e7_5_1_2,
  e7_5_1_3,
  e7_5_1_4,
  e7_5_1_5,
  e7_5_1_6,
  e7_5_1_7,
  e7_5_1_8,
  e7_5_1_9,
  e7_5_2,
  e7_5_2_1,
  e7_5_2_2,
  e7_5_2_3,
  e7_5_2_4,
  e7_5_3,
  e7_5_3_1,
  e7_5_3_1_1,
  e7_5_3_1_2,
  e7_5_3_2,
  e7_5_4,
  e7_5_5,
  e7_6,
  e7_6_1,
  e7_6_2,
  e7_6_2_1,
  e7_6_2_2,
  e7_6_2_3,
  e7_6_2_4,
  e7_6_3,
  e7_6_3_1,
  e7_7,
  e7_7_1,
  e7_7_2,
  e7_7_3,
  e7_7_4,
  e7_7_5,
  e7_7_6,
  e7_7_7,
  e7_7_7_1,
  e7_7_7_2,
  e7_7_7_3,
  e7_7_7_4,
  e7_7_7_5,
  e7_7_8,
  e7_7_8_1,
  e7_7_8_2,
  e7_7_8_3,
  e7_7_9,
  e7_8,
  e7_8_1,
  e7_8_2,
  e7_8_3,
];
