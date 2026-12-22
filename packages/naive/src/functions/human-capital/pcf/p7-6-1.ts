// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_6 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PromotionOrDemotionDecision = owed("promotion-or-demotion", "decision", "a decision kind with no module yet", "promotion or demotion");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const PerformanceReview = owed("performance-review", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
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
