// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e5 } from "./element.ts";
import { e5_1 } from "./5.1-establish-service-delivery-governance-and-strategies/element.ts";
import { e5_1_1 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/element.ts";
import { e5_1_1_1 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/5.1.1.1-set-up-and-maintain-service-delivery-governance-and-management-system/element.ts";
import { e5_1_1_2 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/5.1.1.2-manage-service-delivery-performance/element.ts";
import { e5_1_1_3 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/5.1.1.3-manage-service-delivery-development-and-direction/element.ts";
import { e5_1_1_4 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/5.1.1.4-solicit-feedback-from-customer-on-service-delivery-satisfaction/element.ts";
import { e5_1_2 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/element.ts";
import { e5_1_2_1 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/5.1.2.1-define-service-delivery-goals/element.ts";
import { e5_1_2_2 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/5.1.2.2-define-labor-policies/element.ts";
import { e5_1_2_3 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/5.1.2.3-evaluate-resource-availability/element.ts";
import { e5_1_2_4 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/5.1.2.4-define-service-delivery-network-and-supply-constraints/element.ts";
import { e5_1_2_5 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/5.1.2.5-define-service-delivery-process/element.ts";
import { e5_1_2_6 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/5.1.2.6-review-and-validate-service-delivery-procedures/element.ts";
import { e5_1_2_7 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/5.1.2.7-define-service-delivery-workplace-layout-and-infrastructure/element.ts";
import { e5_2 } from "./5.2-manage-service-delivery-resources/element.ts";
import { e5_2_1 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/element.ts";
import { e5_2_1_1 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/5.2.1.1-monitor-pipeline/element.ts";
import { e5_2_1_2 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/5.2.1.2-develop-baseline-forecasts/element.ts";
import { e5_2_1_3 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/5.2.1.3-collaborate-with-customers/element.ts";
import { e5_2_1_4 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/5.2.1.4-develop-consensus-forecast/element.ts";
import { e5_2_1_5 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/5.2.1.5-determine-availability-of-skills-to-deliver-on-current-and-forecast-customer-orders/element.ts";
import { e5_2_1_6 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/5.2.1.6-monitor-activity-against-forecast-and-revise-forecast/element.ts";
import { e5_2_1_7 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/5.2.1.7-evaluate-and-revise-forecasting-approach/element.ts";
import { e5_2_1_8 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/5.2.1.8-measure-forecast-accuracy/element.ts";
import { e5_2_2 } from "./5.2-manage-service-delivery-resources/5.2.2-create-and-manage-resource-plan/element.ts";
import { e5_2_2_1 } from "./5.2-manage-service-delivery-resources/5.2.2-create-and-manage-resource-plan/5.2.2.1-define-and-manage-skills-taxonomy/element.ts";
import { e5_2_2_2 } from "./5.2-manage-service-delivery-resources/5.2.2-create-and-manage-resource-plan/5.2.2.2-create-resource-plan/element.ts";
import { e5_2_2_3 } from "./5.2-manage-service-delivery-resources/5.2.2-create-and-manage-resource-plan/5.2.2.3-match-resource-demand-with-capacity-skills-and-capabilities/element.ts";
import { e5_2_2_4 } from "./5.2-manage-service-delivery-resources/5.2.2-create-and-manage-resource-plan/5.2.2.4-collaborate-with-suppliers-and-partners-to-supplement-skills-and-capabilities/element.ts";
import { e5_2_2_5 } from "./5.2-manage-service-delivery-resources/5.2.2-create-and-manage-resource-plan/5.2.2.5-identify-critical-resources-and-supplier-capacity/element.ts";
import { e5_2_2_6 } from "./5.2-manage-service-delivery-resources/5.2.2-create-and-manage-resource-plan/5.2.2.6-monitor-and-manage-resource-capacity-and-availability/element.ts";
import { e5_2_3 } from "./5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/element.ts";
import { e5_2_3_1 } from "./5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/5.2.3.1-develop-service-delivery-training-plan/element.ts";
import { e5_2_3_2 } from "./5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/5.2.3.2-develop-training-materials/element.ts";
import { e5_2_3_3 } from "./5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/5.2.3.3-manage-training-schedule/element.ts";
import { e5_2_3_4 } from "./5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/5.2.3.4-deliver-operations-training/element.ts";
import { e5_2_3_5 } from "./5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/5.2.3.5-deliver-technical-training/element.ts";
import { e5_2_3_6 } from "./5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/5.2.3.6-perform-skill-and-capability-testing/element.ts";
import { e5_2_3_7 } from "./5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/5.2.3.7-evaluate-training-effectiveness/element.ts";
import { e5_3 } from "./5.3-manage-and-operate-service-delivery-system/element.ts";
import { e5_3_1 } from "./5.3-manage-and-operate-service-delivery-system/5.3.1-perform-service-delivery-system-planning/element.ts";
import { e5_3_2 } from "./5.3-manage-and-operate-service-delivery-system/5.3.2-perform-service-delivery-system-startup/element.ts";
import { e5_3_3 } from "./5.3-manage-and-operate-service-delivery-system/5.3.3-operate-service-delivery-system/element.ts";
import { e5_3_4 } from "./5.3-manage-and-operate-service-delivery-system/5.3.4-assure-service-delivery-system-service/element.ts";
import { e5_4 } from "./5.4-deliver-service-to-customer/element.ts";
import { e5_4_1 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/element.ts";
import { e5_4_1_1 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/5.4.1.1-review-contract-and-agreed-terms/element.ts";
import { e5_4_1_2 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/5.4.1.2-understand-customer-requirements-and-define-refine-approach/element.ts";
import { e5_4_1_3 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/5.4.1.3-modify-revise-and-approve-project-plan/element.ts";
import { e5_4_1_4 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/5.4.1.4-review-customer-business-objectives/element.ts";
import { e5_4_1_5 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/5.4.1.5-confirm-environmental-readiness/element.ts";
import { e5_4_1_6 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/5.4.1.6-identify-select-and-assign-resources/element.ts";
import { e5_4_1_6_1 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/5.4.1.6-identify-select-and-assign-resources/5.4.1.6.1-establish-people-objectives/element.ts";
import { e5_4_1_6_2 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/5.4.1.6-identify-select-and-assign-resources/5.4.1.6.2-establish-engagement-rules/element.ts";
import { e5_4_1_7 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/5.4.1.7-plan-for-service-delivery/element.ts";
import { e5_4_2 } from "./5.4-deliver-service-to-customer/5.4.2-execute-service-delivery/element.ts";
import { e5_4_2_1 } from "./5.4-deliver-service-to-customer/5.4.2-execute-service-delivery/5.4.2.1-analyze-environment-and-customer-needs/element.ts";
import { e5_4_2_2 } from "./5.4-deliver-service-to-customer/5.4.2-execute-service-delivery/5.4.2.2-define-solution/element.ts";
import { e5_4_2_3 } from "./5.4-deliver-service-to-customer/5.4.2-execute-service-delivery/5.4.2.3-validate-solution/element.ts";
import { e5_4_2_4 } from "./5.4-deliver-service-to-customer/5.4.2-execute-service-delivery/5.4.2.4-identify-changes/element.ts";
import { e5_4_2_5 } from "./5.4-deliver-service-to-customer/5.4.2-execute-service-delivery/5.4.2.5-obtain-approval-to-proceed/element.ts";
import { e5_4_2_6 } from "./5.4-deliver-service-to-customer/5.4.2-execute-service-delivery/5.4.2.6-make-build-buy-solution/element.ts";
import { e5_4_2_7 } from "./5.4-deliver-service-to-customer/5.4.2-execute-service-delivery/5.4.2.7-deploy-solution/element.ts";
import { e5_4_3 } from "./5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/element.ts";
import { e5_4_3_1 } from "./5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/5.4.3.1-conduct-service-delivery-project-review-and-evaluate-success/element.ts";
import { e5_4_3_2 } from "./5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/5.4.3.2-complete-finalize-financial-management-activities/element.ts";
import { e5_4_3_3 } from "./5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/5.4.3.3-confirm-delivery-according-to-contract-terms/element.ts";
import { e5_4_3_4 } from "./5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/5.4.3.4-release-resources/element.ts";
import { e5_4_3_5 } from "./5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/5.4.3.5-manage-service-delivery-completion/element.ts";
import { e5_4_3_6 } from "./5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/5.4.3.6-harvest-knowledge/element.ts";
import { e5_4_3_7 } from "./5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/5.4.3.7-archive-records-and-update-systems/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e5,
  e5_1,
  e5_1_1,
  e5_1_1_1,
  e5_1_1_2,
  e5_1_1_3,
  e5_1_1_4,
  e5_1_2,
  e5_1_2_1,
  e5_1_2_2,
  e5_1_2_3,
  e5_1_2_4,
  e5_1_2_5,
  e5_1_2_6,
  e5_1_2_7,
  e5_2,
  e5_2_1,
  e5_2_1_1,
  e5_2_1_2,
  e5_2_1_3,
  e5_2_1_4,
  e5_2_1_5,
  e5_2_1_6,
  e5_2_1_7,
  e5_2_1_8,
  e5_2_2,
  e5_2_2_1,
  e5_2_2_2,
  e5_2_2_3,
  e5_2_2_4,
  e5_2_2_5,
  e5_2_2_6,
  e5_2_3,
  e5_2_3_1,
  e5_2_3_2,
  e5_2_3_3,
  e5_2_3_4,
  e5_2_3_5,
  e5_2_3_6,
  e5_2_3_7,
  e5_3,
  e5_3_1,
  e5_3_2,
  e5_3_3,
  e5_3_4,
  e5_4,
  e5_4_1,
  e5_4_1_1,
  e5_4_1_2,
  e5_4_1_3,
  e5_4_1_4,
  e5_4_1_5,
  e5_4_1_6,
  e5_4_1_6_1,
  e5_4_1_6_2,
  e5_4_1_7,
  e5_4_2,
  e5_4_2_1,
  e5_4_2_2,
  e5_4_2_3,
  e5_4_2_4,
  e5_4_2_5,
  e5_4_2_6,
  e5_4_2_7,
  e5_4_3,
  e5_4_3_1,
  e5_4_3_2,
  e5_4_3_3,
  e5_4_3_4,
  e5_4_3_5,
  e5_4_3_6,
  e5_4_3_7,
];
