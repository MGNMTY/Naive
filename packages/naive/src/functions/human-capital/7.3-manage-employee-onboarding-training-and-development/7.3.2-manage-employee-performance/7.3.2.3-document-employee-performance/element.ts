import { E7_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, PromotionOrDemotionDecision } from "../../../../shared/owed.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { PerformanceReview } from "../../../../../records/types/performance-review.record.ts";

// APQC PCF 8.0, element 21435, name: "Document employee performance"
// APQC PCF 8.0, element 21435, definition: "Document the results of both formal reviews to include both positive and negative feedback and commentary. May include acknowledgement by involved parties."
// Ours, printed from the slots below, name: "Write down the information about what was said in a person's review"
// Ours, printed from the slots below, definition: "Write down the information about what was said in a person's review, so that anyone who may see it can rely on what is on record about what was said in a person's review. What it says is stated by the performance review record. Where it comes from is stated by the meeting record. What it is used for is stated by the training plan record and the promotion or demotion decision. That it is right is shown by the performance review record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long a review is kept. It starts when a period starts, a period ends or a one-on-one meeting falls due. It reads the performance review and meeting records. It is held to the delegation record. The human capital agent performs it. It writes the performance review record."
export const e7_3_2_3: Element = {
  id: "7.3.2.3", level: 4, parent: E7_3_2,
  pcf_id: 21435,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: PerformanceReview, words: "what was said in a person's review" }, {
    holds: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    source: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: TrainingPlan }, { decision: PromotionOrDemotionDecision }], TEMPLATE_DRAFT),
    correct: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a review is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: PerformanceReview, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PerformanceReview, place: "inside" },
    { record: Meeting, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
