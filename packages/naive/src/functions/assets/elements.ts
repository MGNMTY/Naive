// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e10 } from "./element.ts";
import { e10_1 } from "./10.1-plan-and-acquire-assets/element.ts";
import { e10_1_1 } from "./10.1-plan-and-acquire-assets/10.1.1-develop-property-strategy-and-long-term-vision/element.ts";
import { e10_1_1_1 } from "./10.1-plan-and-acquire-assets/10.1.1-develop-property-strategy-and-long-term-vision/10.1.1.1-confirm-alignment-of-property-requirements-with-business-strategy/element.ts";
import { e10_1_1_2 } from "./10.1-plan-and-acquire-assets/10.1.1-develop-property-strategy-and-long-term-vision/10.1.1.2-appraise-the-external-environment/element.ts";
import { e10_1_1_3 } from "./10.1-plan-and-acquire-assets/10.1.1-develop-property-strategy-and-long-term-vision/10.1.1.3-determine-build-buy-or-lease-decision/element.ts";
import { e10_1_2 } from "./10.1-plan-and-acquire-assets/10.1.2-plan-facility/element.ts";
import { e10_1_2_1 } from "./10.1-plan-and-acquire-assets/10.1.2-plan-facility/10.1.2.1-design-facility/element.ts";
import { e10_1_2_2 } from "./10.1-plan-and-acquire-assets/10.1.2-plan-facility/10.1.2.2-analyze-budget/element.ts";
import { e10_1_2_3 } from "./10.1-plan-and-acquire-assets/10.1.2-plan-facility/10.1.2.3-select-property/element.ts";
import { e10_1_2_4 } from "./10.1-plan-and-acquire-assets/10.1.2-plan-facility/10.1.2.4-negotiate-terms-for-facility/element.ts";
import { e10_1_2_5 } from "./10.1-plan-and-acquire-assets/10.1.2-plan-facility/10.1.2.5-manage-construction-or-modification-to-building/element.ts";
import { e10_1_3 } from "./10.1-plan-and-acquire-assets/10.1.3-provide-workspace-and-facilities/element.ts";
import { e10_1_3_1 } from "./10.1-plan-and-acquire-assets/10.1.3-provide-workspace-and-facilities/10.1.3.1-acquire-workspace-and-facilities/element.ts";
import { e10_1_3_2 } from "./10.1-plan-and-acquire-assets/10.1.3-provide-workspace-and-facilities/10.1.3.2-change-fit-form-function-of-workspace-and-facilities/element.ts";
import { e10_1_4 } from "./10.1-plan-and-acquire-assets/10.1.4-manage-facilities-operations/element.ts";
import { e10_1_4_1 } from "./10.1-plan-and-acquire-assets/10.1.4-manage-facilities-operations/10.1.4.1-relocate-people/element.ts";
import { e10_1_4_2 } from "./10.1-plan-and-acquire-assets/10.1.4-manage-facilities-operations/10.1.4.2-relocate-material-and-tools/element.ts";
import { e10_1_4_3 } from "./10.1-plan-and-acquire-assets/10.1.4-manage-facilities-operations/10.1.4.3-provide-facility-access-and-security/element.ts";
import { e10_2 } from "./10.2-design-and-construct-assets/element.ts";
import { e10_2_1 } from "./10.2-design-and-construct-assets/10.2.1-manage-capital-program-for-assets/element.ts";
import { e10_2_1_1 } from "./10.2-design-and-construct-assets/10.2.1-manage-capital-program-for-assets/10.2.1.1-define-capital-investment-plan/element.ts";
import { e10_2_1_2 } from "./10.2-design-and-construct-assets/10.2.1-manage-capital-program-for-assets/10.2.1.2-monitor-capital-program/element.ts";
import { e10_2_1_3 } from "./10.2-design-and-construct-assets/10.2.1-manage-capital-program-for-assets/10.2.1.3-secure-construction-financing/element.ts";
import { e10_2_2 } from "./10.2-design-and-construct-assets/10.2.2-design-and-plan-asset-construction/element.ts";
import { e10_2_2_1 } from "./10.2-design-and-construct-assets/10.2.2-design-and-plan-asset-construction/10.2.2.1-develop-construction-strategy/element.ts";
import { e10_2_2_2 } from "./10.2-design-and-construct-assets/10.2.2-design-and-plan-asset-construction/10.2.2.2-perform-construction-performance-management/element.ts";
import { e10_2_2_3 } from "./10.2-design-and-construct-assets/10.2.2-design-and-plan-asset-construction/10.2.2.3-obtain-construction-permissions/element.ts";
import { e10_2_2_4 } from "./10.2-design-and-construct-assets/10.2.2-design-and-plan-asset-construction/10.2.2.4-design-assets/element.ts";
import { e10_2_2_5 } from "./10.2-design-and-construct-assets/10.2.2-design-and-plan-asset-construction/10.2.2.5-plan-construction-resources/element.ts";
import { e10_2_3 } from "./10.2-design-and-construct-assets/10.2.3-schedule-and-perform-construction-work/element.ts";
import { e10_2_3_1 } from "./10.2-design-and-construct-assets/10.2.3-schedule-and-perform-construction-work/10.2.3.1-schedule-construction-work/element.ts";
import { e10_2_3_2 } from "./10.2-design-and-construct-assets/10.2.3-schedule-and-perform-construction-work/10.2.3.2-obtain-resources/element.ts";
import { e10_2_3_3 } from "./10.2-design-and-construct-assets/10.2.3-schedule-and-perform-construction-work/10.2.3.3-construct-new-assets/element.ts";
import { e10_2_3_4 } from "./10.2-design-and-construct-assets/10.2.3-schedule-and-perform-construction-work/10.2.3.4-augment-existing-assets/element.ts";
import { e10_2_3_5 } from "./10.2-design-and-construct-assets/10.2.3-schedule-and-perform-construction-work/10.2.3.5-renew-replace-assets/element.ts";
import { e10_2_4 } from "./10.2-design-and-construct-assets/10.2.4-manage-asset-construction/element.ts";
import { e10_2_4_1 } from "./10.2-design-and-construct-assets/10.2.4-manage-asset-construction/10.2.4.1-monitor-work-performance/element.ts";
import { e10_2_4_2 } from "./10.2-design-and-construct-assets/10.2.4-manage-asset-construction/10.2.4.2-undertake-construction-quality-control/element.ts";
import { e10_2_4_3 } from "./10.2-design-and-construct-assets/10.2.4-manage-asset-construction/10.2.4.3-create-work-and-asset-records/element.ts";
import { e10_2_4_4 } from "./10.2-design-and-construct-assets/10.2.4-manage-asset-construction/10.2.4.4-manage-safety-security-and-access-to-sites/element.ts";
import { e10_2_4_5 } from "./10.2-design-and-construct-assets/10.2.4-manage-asset-construction/10.2.4.5-schedule-and-perform-commissioning/element.ts";
import { e10_3 } from "./10.3-maintain-assets/element.ts";
import { e10_3_1 } from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/element.ts";
import { e10_3_1_1 } from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/10.3.1.1-develop-maintenance-strategies/element.ts";
import { e10_3_1_2 } from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/10.3.1.2-analyze-assets-and-predict-maintenance-requirements/element.ts";
import { e10_3_1_3 } from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/10.3.1.3-specify-maintenance-policies/element.ts";
import { e10_3_1_4 } from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/10.3.1.4-integrate-preventive-maintenance-into-operations-schedule/element.ts";
import { e10_3_1_5 } from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/10.3.1.5-identify-work-management-tasks-priorities/element.ts";
import { e10_3_1_6 } from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/10.3.1.6-conduct-resource-planning/element.ts";
import { e10_3_1_7 } from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/10.3.1.7-create-work-plans/element.ts";
import { e10_3_2 } from "./10.3-maintain-assets/10.3.2-manage-asset-maintenance/element.ts";
import { e10_3_2_1 } from "./10.3-maintain-assets/10.3.2-manage-asset-maintenance/10.3.2.1-schedule-maintenance-work/element.ts";
import { e10_3_2_2 } from "./10.3-maintain-assets/10.3.2-manage-asset-maintenance/10.3.2.2-obtain-required-resources/element.ts";
import { e10_3_2_3 } from "./10.3-maintain-assets/10.3.2-manage-asset-maintenance/10.3.2.3-undertake-quality-control/element.ts";
import { e10_3_2_4 } from "./10.3-maintain-assets/10.3.2-manage-asset-maintenance/10.3.2.4-update-work-and-asset-records/element.ts";
import { e10_3_2_5 } from "./10.3-maintain-assets/10.3.2-manage-asset-maintenance/10.3.2.5-manage-maintenance-work-safety/element.ts";
import { e10_3_2_6 } from "./10.3-maintain-assets/10.3.2-manage-asset-maintenance/10.3.2.6-define-maintenance-performance-targets/element.ts";
import { e10_3_2_7 } from "./10.3-maintain-assets/10.3.2-manage-asset-maintenance/10.3.2.7-monitor-maintenance-performance-against-targets-contracts/element.ts";
import { e10_3_3 } from "./10.3-maintain-assets/10.3.3-perform-asset-maintenance/element.ts";
import { e10_3_3_1 } from "./10.3-maintain-assets/10.3.3-perform-asset-maintenance/10.3.3.1-perform-preventative-asset-maintenance/element.ts";
import { e10_3_3_2 } from "./10.3-maintain-assets/10.3.3-perform-asset-maintenance/10.3.3.2-perform-routine-asset-maintenance/element.ts";
import { e10_3_3_3 } from "./10.3-maintain-assets/10.3.3-perform-asset-maintenance/10.3.3.3-perform-corrective-asset-maintenance-and-repairs/element.ts";
import { e10_3_3_4 } from "./10.3-maintain-assets/10.3.3-perform-asset-maintenance/10.3.3.4-identify-unplanned-maintenance-requirements/element.ts";
import { e10_3_3_5 } from "./10.3-maintain-assets/10.3.3-perform-asset-maintenance/10.3.3.5-perform-unplanned-maintenance-and-repairs/element.ts";
import { e10_4 } from "./10.4-manage-asset-end-of-life/element.ts";
import { e10_4_1 } from "./10.4-manage-asset-end-of-life/10.4.1-develop-exit-strategy/element.ts";
import { e10_4_1_1 } from "./10.4-manage-asset-end-of-life/10.4.1-develop-exit-strategy/10.4.1.1-monitor-useful-life-of-assets/element.ts";
import { e10_4_1_2 } from "./10.4-manage-asset-end-of-life/10.4.1-develop-exit-strategy/10.4.1.2-perform-cost-vs-benefit-analysis-for-replacement/element.ts";
import { e10_4_2 } from "./10.4-manage-asset-end-of-life/10.4.2-decommission-productive-assets/element.ts";
import { e10_4_3 } from "./10.4-manage-asset-end-of-life/10.4.3-perform-sale-or-trade/element.ts";
import { e10_4_4 } from "./10.4-manage-asset-end-of-life/10.4.4-manage-take-back-centers/element.ts";
import { e10_4_5 } from "./10.4-manage-asset-end-of-life/10.4.5-dismantle-assets/element.ts";
import { e10_4_6 } from "./10.4-manage-asset-end-of-life/10.4.6-track-parts/element.ts";
import { e10_4_7 } from "./10.4-manage-asset-end-of-life/10.4.7-recycle-parts/element.ts";
import { e10_4_8 } from "./10.4-manage-asset-end-of-life/10.4.8-ship-hazardous-material/element.ts";
import { e10_4_9 } from "./10.4-manage-asset-end-of-life/10.4.9-provide-government-reporting/element.ts";
import { e10_4_10 } from "./10.4-manage-asset-end-of-life/10.4.10-perform-abandonment/element.ts";
import { e10_4_10_1 } from "./10.4-manage-asset-end-of-life/10.4.10-perform-abandonment/10.4.10.1-demolish-and-secure/element.ts";
import { e10_4_10_2 } from "./10.4-manage-asset-end-of-life/10.4.10-perform-abandonment/10.4.10.2-restore-site/element.ts";
import { e10_4_10_3 } from "./10.4-manage-asset-end-of-life/10.4.10-perform-abandonment/10.4.10.3-monitor-site-for-duration-of-time-required-by-regulators/element.ts";
import { e10_4_10_4 } from "./10.4-manage-asset-end-of-life/10.4.10-perform-abandonment/10.4.10.4-prepare-handover-to-new-operator-or-landowner/element.ts";
import { e10_4_11 } from "./10.4-manage-asset-end-of-life/10.4.11-perform-waste-and-hazardous-goods-management/element.ts";
import { e10_4_11_1 } from "./10.4-manage-asset-end-of-life/10.4.11-perform-waste-and-hazardous-goods-management/10.4.11.1-maintain-material-safety-data-sheets/element.ts";
import { e10_4_11_2 } from "./10.4-manage-asset-end-of-life/10.4.11-perform-waste-and-hazardous-goods-management/10.4.11.2-maintain-awareness-of-and-communicate-regulatory-requirements/element.ts";
import { e10_4_11_3 } from "./10.4-manage-asset-end-of-life/10.4.11-perform-waste-and-hazardous-goods-management/10.4.11.3-maintain-hazardous-material-handling-and-disposal/element.ts";
import { e10_4_11_4 } from "./10.4-manage-asset-end-of-life/10.4.11-perform-waste-and-hazardous-goods-management/10.4.11.4-manage-compliance-audits/element.ts";
import { e10_4_11_5 } from "./10.4-manage-asset-end-of-life/10.4.11-perform-waste-and-hazardous-goods-management/10.4.11.5-recognize-need-to-disposition-hazardous-materials-waste/element.ts";
import { e10_4_11_6 } from "./10.4-manage-asset-end-of-life/10.4.11-perform-waste-and-hazardous-goods-management/10.4.11.6-determine-disposition-and-associated-processing/element.ts";
import { e10_4_11_7 } from "./10.4-manage-asset-end-of-life/10.4.11-perform-waste-and-hazardous-goods-management/10.4.11.7-manage-disposition-disposal-reprocessing-activities/element.ts";
import { e10_4_11_8 } from "./10.4-manage-asset-end-of-life/10.4.11-perform-waste-and-hazardous-goods-management/10.4.11.8-manage-documentation-and-reporting/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e10,
  e10_1,
  e10_1_1,
  e10_1_1_1,
  e10_1_1_2,
  e10_1_1_3,
  e10_1_2,
  e10_1_2_1,
  e10_1_2_2,
  e10_1_2_3,
  e10_1_2_4,
  e10_1_2_5,
  e10_1_3,
  e10_1_3_1,
  e10_1_3_2,
  e10_1_4,
  e10_1_4_1,
  e10_1_4_2,
  e10_1_4_3,
  e10_2,
  e10_2_1,
  e10_2_1_1,
  e10_2_1_2,
  e10_2_1_3,
  e10_2_2,
  e10_2_2_1,
  e10_2_2_2,
  e10_2_2_3,
  e10_2_2_4,
  e10_2_2_5,
  e10_2_3,
  e10_2_3_1,
  e10_2_3_2,
  e10_2_3_3,
  e10_2_3_4,
  e10_2_3_5,
  e10_2_4,
  e10_2_4_1,
  e10_2_4_2,
  e10_2_4_3,
  e10_2_4_4,
  e10_2_4_5,
  e10_3,
  e10_3_1,
  e10_3_1_1,
  e10_3_1_2,
  e10_3_1_3,
  e10_3_1_4,
  e10_3_1_5,
  e10_3_1_6,
  e10_3_1_7,
  e10_3_2,
  e10_3_2_1,
  e10_3_2_2,
  e10_3_2_3,
  e10_3_2_4,
  e10_3_2_5,
  e10_3_2_6,
  e10_3_2_7,
  e10_3_3,
  e10_3_3_1,
  e10_3_3_2,
  e10_3_3_3,
  e10_3_3_4,
  e10_3_3_5,
  e10_4,
  e10_4_1,
  e10_4_1_1,
  e10_4_1_2,
  e10_4_2,
  e10_4_3,
  e10_4_4,
  e10_4_5,
  e10_4_6,
  e10_4_7,
  e10_4_8,
  e10_4_9,
  e10_4_10,
  e10_4_10_1,
  e10_4_10_2,
  e10_4_10_3,
  e10_4_10_4,
  e10_4_11,
  e10_4_11_1,
  e10_4_11_2,
  e10_4_11_3,
  e10_4_11_4,
  e10_4_11_5,
  e10_4_11_6,
  e10_4_11_7,
  e10_4_11_8,
];
