import { BUSINESS } from "../../../../core/element-id.ts";
import { E7_6 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { HumanCapitalAgent, PromotionOrDemotionDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { CompensationPlan } from "../../../../records/types/compensation-plan.record.ts";
import { PerformanceReview } from "../../../../records/types/performance-review.record.ts";

const PerformanceReviewProposedMove = owed("performance-review-proposed-move", "trigger", "an event with no module yet", "a performance review proposes a move");
const TeamPlanProposedMove = owed("team-plan-proposed-move", "trigger", "an event with no module yet", "the team plan proposes a move");

// APQC PCF 8.0, element 10512, name: "Manage promotion and demotion process"
// APQC PCF 8.0, element 10512, definition: "Administering the process of promoting and demoting employees. Design a system for advancing or demoting an employee's rank or position. Leverage techniques such as horizontal promotion, vertical promotion, dry promotion, and involuntary/voluntary demotion."
// Ours, printed from the slots below, name: "Make each change to a person's rank"
// Ours, printed from the slots below, definition: "Make each change to a person's rank, so that a person's rank is altered on purpose, and what depended on the old way still works. What is altered is stated by the promotion or demotion decision. Why it is made is stated by the performance review record and the team plan record. Whom and what it touches is stated by the people record and the org unit record. What could go wrong is stated by nothing, because no record says what could go wrong when a person's rank changes. How it is undone is stated by nothing, because no record says how a promotion or a demotion is undone. It is approved only by the decision rights record. That it took hold is shown by the people record. It starts when a performance review proposes a move or the team plan proposes a move. It reads the people, performance review, team plan, compensation plan and budget records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the people record. It records the promotion or demotion decision."
export const e7_6_1: Element = {
  id: "7.6.1", level: 3, parent: E7_6,
  pcf_id: 10512,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: People, words: "a person's rank" }, {
    from_to: proposed({ decision: PromotionOrDemotionDecision }, TEMPLATE_DRAFT),
    reason: proposed([{ record: PerformanceReview }, { record: TeamPlan }], TEMPLATE_DRAFT),
    touches: proposed([{ record: People }, { record: OrgUnit }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a person's rank changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a promotion or a demotion is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: People }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: PromotionOrDemotionDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: PerformanceReview, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: CompensationPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PerformanceReviewProposedMove },
    { kind: "event", ref: TeamPlanProposedMove },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
