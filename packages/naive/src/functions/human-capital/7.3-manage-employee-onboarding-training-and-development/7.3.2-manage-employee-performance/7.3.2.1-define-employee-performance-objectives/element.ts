import { E7_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PerformanceReview } from "../../../../../records/types/performance-review.record.ts";

// APQC PCF 8.0, element 10479, name: "Define employee performance objectives"
// APQC PCF 8.0, element 10479, definition: "Outlining the objectives for employee performance. Establish key performance objectives and measures such as customer-focus objectives, financially focused objectives, and employee growth objectives."
// Ours, printed from the slots below, name: "Set each goal for a person's own work"
// Ours, printed from the slots below, definition: "Set each goal for a person's own work, so that everyone working on a person's own work can tell what is meant to become true, and whether it has. What is true once it is met is stated by the performance review record. The figure that shows it is stated by the performance review record. The date it is meant for is stated by the performance review record. Who answers for it is stated by the people record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the delegation record. It starts when a period starts, a period ends or a one-on-one meeting falls due. It reads the people and goal records. It is held to the delegation record. The human capital agent performs it. It writes the performance review record."
export const e7_3_2_1: Element = {
  id: "7.3.2.1", level: 4, parent: E7_3_2,
  pcf_id: 10479,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: PerformanceReview, words: "a person's own work" }, {
    true_when: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    measure: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    due: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    owner: proposed({ record: People }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: PerformanceReview, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
