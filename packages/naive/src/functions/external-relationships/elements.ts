// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../metamodel/element.ts";
import { e12 } from "./element.ts";
import { e12_1 } from "./12.1-build-investor-relationships/element.ts";
import { e12_1_1 } from "./12.1-build-investor-relationships/12.1.1-plan-build-and-manage-lender-relations/element.ts";
import { e12_1_2 } from "./12.1-build-investor-relationships/12.1.2-plan-build-and-manage-analyst-relations/element.ts";
import { e12_1_3 } from "./12.1-build-investor-relationships/12.1.3-communicate-with-shareholders/element.ts";
import { e12_2 } from "./12.2-manage-government-and-industry-relationships/element.ts";
import { e12_2_1 } from "./12.2-manage-government-and-industry-relationships/12.2.1-manage-government-relations/element.ts";
import { e12_2_1_1 } from "./12.2-manage-government-and-industry-relationships/12.2.1-manage-government-relations/12.2.1.1-assess-relationships/element.ts";
import { e12_2_1_2 } from "./12.2-manage-government-and-industry-relationships/12.2.1-manage-government-relations/12.2.1.2-appoint-responsible-executives/element.ts";
import { e12_2_1_3 } from "./12.2-manage-government-and-industry-relationships/12.2.1-manage-government-relations/12.2.1.3-monitor-relationships/element.ts";
import { e12_2_1_4 } from "./12.2-manage-government-and-industry-relationships/12.2.1-manage-government-relations/12.2.1.4-receive-input-from-internal-advisors/element.ts";
import { e12_2_1_5 } from "./12.2-manage-government-and-industry-relationships/12.2.1-manage-government-relations/12.2.1.5-receive-input-from-external-advisors/element.ts";
import { e12_2_1_6 } from "./12.2-manage-government-and-industry-relationships/12.2.1-manage-government-relations/12.2.1.6-liaise-with-authorities/element.ts";
import { e12_2_2 } from "./12.2-manage-government-and-industry-relationships/12.2.2-manage-relations-with-quasi-government-bodies/element.ts";
import { e12_2_2_1 } from "./12.2-manage-government-and-industry-relationships/12.2.2-manage-relations-with-quasi-government-bodies/12.2.2.1-establish-relationships-with-agencies/element.ts";
import { e12_2_2_2 } from "./12.2-manage-government-and-industry-relationships/12.2.2-manage-relations-with-quasi-government-bodies/12.2.2.2-respond-to-audit-inquiries/element.ts";
import { e12_2_2_3 } from "./12.2-manage-government-and-industry-relationships/12.2.2-manage-relations-with-quasi-government-bodies/12.2.2.3-maintain-documentation-of-contacts/element.ts";
import { e12_2_2_4 } from "./12.2-manage-government-and-industry-relationships/12.2.2-manage-relations-with-quasi-government-bodies/12.2.2.4-plan-and-manage-meetings/element.ts";
import { e12_2_3 } from "./12.2-manage-government-and-industry-relationships/12.2.3-manage-relations-with-trade-or-industry-groups/element.ts";
import { e12_2_3_1 } from "./12.2-manage-government-and-industry-relationships/12.2.3-manage-relations-with-trade-or-industry-groups/12.2.3.1-evaluate-the-requirements-for-strategic-relationships/element.ts";
import { e12_2_3_2 } from "./12.2-manage-government-and-industry-relationships/12.2.3-manage-relations-with-trade-or-industry-groups/12.2.3.2-monitor-the-success-of-the-partnerships/element.ts";
import { e12_2_3_3 } from "./12.2-manage-government-and-industry-relationships/12.2.3-manage-relations-with-trade-or-industry-groups/12.2.3.3-extend-or-change-the-relationships/element.ts";
import { e12_2_4 } from "./12.2-manage-government-and-industry-relationships/12.2.4-manage-lobby-activities/element.ts";
import { e12_3 } from "./12.3-manage-relations-with-board-of-directors/element.ts";
import { e12_3_1 } from "./12.3-manage-relations-with-board-of-directors/12.3.1-report-financial-results/element.ts";
import { e12_3_2 } from "./12.3-manage-relations-with-board-of-directors/12.3.2-report-audit-findings/element.ts";
import { e12_4 } from "./12.4-manage-legal-and-ethical-issues/element.ts";
import { e12_4_1 } from "./12.4-manage-legal-and-ethical-issues/12.4.1-create-ethics-policies/element.ts";
import { e12_4_2 } from "./12.4-manage-legal-and-ethical-issues/12.4.2-manage-corporate-governance-policies/element.ts";
import { e12_4_3 } from "./12.4-manage-legal-and-ethical-issues/12.4.3-develop-and-perform-preventive-law-programs/element.ts";
import { e12_4_4 } from "./12.4-manage-legal-and-ethical-issues/12.4.4-ensure-compliance/element.ts";
import { e12_4_4_1 } from "./12.4-manage-legal-and-ethical-issues/12.4.4-ensure-compliance/12.4.4.1-plan-and-initiate-compliance-program/element.ts";
import { e12_4_4_2 } from "./12.4-manage-legal-and-ethical-issues/12.4.4-ensure-compliance/12.4.4.2-execute-compliance-program/element.ts";
import { e12_4_5 } from "./12.4-manage-legal-and-ethical-issues/12.4.5-manage-outside-counsel/element.ts";
import { e12_4_5_1 } from "./12.4-manage-legal-and-ethical-issues/12.4.5-manage-outside-counsel/12.4.5.1-assess-problem-and-determine-work-requirements/element.ts";
import { e12_4_5_2 } from "./12.4-manage-legal-and-ethical-issues/12.4.5-manage-outside-counsel/12.4.5.2-engage-retain-outside-counsel-if-necessary/element.ts";
import { e12_4_5_3 } from "./12.4-manage-legal-and-ethical-issues/12.4.5-manage-outside-counsel/12.4.5.3-receive-strategy-budget/element.ts";
import { e12_4_5_4 } from "./12.4-manage-legal-and-ethical-issues/12.4.5-manage-outside-counsel/12.4.5.4-receive-work-product-and-manage-monitor-case-and-work-performed/element.ts";
import { e12_4_5_5 } from "./12.4-manage-legal-and-ethical-issues/12.4.5-manage-outside-counsel/12.4.5.5-process-payment-for-legal-services/element.ts";
import { e12_4_5_6 } from "./12.4-manage-legal-and-ethical-issues/12.4.5-manage-outside-counsel/12.4.5.6-track-legal-activity-performance/element.ts";
import { e12_4_6 } from "./12.4-manage-legal-and-ethical-issues/12.4.6-protect-intellectual-property/element.ts";
import { e12_4_6_1 } from "./12.4-manage-legal-and-ethical-issues/12.4.6-protect-intellectual-property/12.4.6.1-manage-copyrights-patents-and-trademarks/element.ts";
import { e12_4_6_2 } from "./12.4-manage-legal-and-ethical-issues/12.4.6-protect-intellectual-property/12.4.6.2-maintain-intellectual-property-rights-and-restrictions/element.ts";
import { e12_4_6_3 } from "./12.4-manage-legal-and-ethical-issues/12.4.6-protect-intellectual-property/12.4.6.3-administer-licensing-terms/element.ts";
import { e12_4_6_4 } from "./12.4-manage-legal-and-ethical-issues/12.4.6-protect-intellectual-property/12.4.6.4-administer-options/element.ts";
import { e12_4_7 } from "./12.4-manage-legal-and-ethical-issues/12.4.7-resolve-disputes-and-litigations/element.ts";
import { e12_4_8 } from "./12.4-manage-legal-and-ethical-issues/12.4.8-provide-legal-advice-counseling/element.ts";
import { e12_4_9 } from "./12.4-manage-legal-and-ethical-issues/12.4.9-negotiate-and-document-agreements-contracts/element.ts";
import { e12_5 } from "./12.5-manage-public-relations-program/element.ts";
import { e12_5_1 } from "./12.5-manage-public-relations-program/12.5.1-manage-community-relations/element.ts";
import { e12_5_2 } from "./12.5-manage-public-relations-program/12.5.2-manage-media-relations/element.ts";
import { e12_5_3 } from "./12.5-manage-public-relations-program/12.5.3-promote-political-stability/element.ts";
import { e12_5_4 } from "./12.5-manage-public-relations-program/12.5.4-create-press-releases/element.ts";
import { e12_5_5 } from "./12.5-manage-public-relations-program/12.5.5-issue-press-releases/element.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e12,
  e12_1,
  e12_1_1,
  e12_1_2,
  e12_1_3,
  e12_2,
  e12_2_1,
  e12_2_1_1,
  e12_2_1_2,
  e12_2_1_3,
  e12_2_1_4,
  e12_2_1_5,
  e12_2_1_6,
  e12_2_2,
  e12_2_2_1,
  e12_2_2_2,
  e12_2_2_3,
  e12_2_2_4,
  e12_2_3,
  e12_2_3_1,
  e12_2_3_2,
  e12_2_3_3,
  e12_2_4,
  e12_3,
  e12_3_1,
  e12_3_2,
  e12_4,
  e12_4_1,
  e12_4_2,
  e12_4_3,
  e12_4_4,
  e12_4_4_1,
  e12_4_4_2,
  e12_4_5,
  e12_4_5_1,
  e12_4_5_2,
  e12_4_5_3,
  e12_4_5_4,
  e12_4_5_5,
  e12_4_5_6,
  e12_4_6,
  e12_4_6_1,
  e12_4_6_2,
  e12_4_6_3,
  e12_4_6_4,
  e12_4_7,
  e12_4_8,
  e12_4_9,
  e12_5,
  e12_5_1,
  e12_5_2,
  e12_5_3,
  e12_5_4,
  e12_5_5,
];
