// Every hand-written rule of strategy, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { predictNextMoveRule } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.2-analyze-and-evaluate-competition/new-signals.ts";
import { identifySocialAndCulturalChangesRule } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.7-identify-social-and-cultural-changes/identify-social-and-cultural-changes.ts";
import { identifySocialAndCulturalChangesCheckCitationsRule } from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/heard-since-last-run.ts";
import { evaluateInnovationOptionsRule } from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.7-evaluate-innovation-options/evaluate-innovation-options.ts";
import { developInnovationStrategyRule } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.4-develop-innovation-strategy/develop-innovation-strategy.ts";
import { developSharedServicesStrategyRule } from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.6-develop-shared-services-strategy/runs-several-lines.ts";
import { developRoleActivityDiagramsToAssessHandOffActivityRule } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.3-develop-role-activity-diagrams-to-assess-hand-off-activity/handoffs-open.ts";
import { performOrganizationRedesignWorkshopsRule } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.4-perform-organization-redesign-workshops/someone-besides-the-founders.ts";
import { designTheRelationshipsBetweenOrganizationalUnitsRule } from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.5-design-the-relationships-between-organizational-units/more-than-two-functions.ts";
import { analyzeBusinessUnitStrategiesRule } from "./1.2-develop-business-strategy/1.2.7-formulate-business-unit-strategies/1.2.7.1-analyze-business-unit-strategies/more-than-one-line.ts";
import { winLossTestRule } from "./any-closed-with-reason.ts";
import { checkSourcesRule } from "./check-sources.ts";
import { nameTheDecisionRule } from "./name-the-decision.ts";
import { scoreTheOddsRule } from "./scorable-bets.ts";
import { winLossRule } from "./win-loss.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  identifySocialAndCulturalChangesRule,
  identifySocialAndCulturalChangesCheckCitationsRule,
  evaluateInnovationOptionsRule,
  developInnovationStrategyRule,
  developSharedServicesStrategyRule,
  developRoleActivityDiagramsToAssessHandOffActivityRule,
  performOrganizationRedesignWorkshopsRule,
  designTheRelationshipsBetweenOrganizationalUnitsRule,
  analyzeBusinessUnitStrategiesRule,
  scoreTheOddsRule,
  nameTheDecisionRule,
  checkSourcesRule,
  predictNextMoveRule,
  winLossRule,
  winLossTestRule,
];
