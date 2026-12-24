import { E12_2_3, E12_2_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, JoinKeepOrLeaveDecision, RelationshipReview, RelationshipReviewComputation, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12880, name: "Monitor the success of the partnerships"
// APQC PCF 8.0, element 12880, definition: "Analyzing current relationships with trade and industry groups. Ensure that the partnership in successful and make modifications where needed."
// Ours, printed from the slots below, name: "Watch the performance of each membership of a trade or industry group"
// Ours, printed from the slots below, definition: "Watch the performance of each membership of a trade or industry group, so that where each membership of a trade or industry group falls short is seen while there is still time to act. What was expected is stated by the relationship record and the goal record. What happened is stated by the relationship record and the money summary record. How far apart the two are is relationship review, which activity 12.2.3.2 computes. Why they differ is stated by relationship review, which activity 12.2.3.2 computes. What is done about it is stated by the join, keep or leave decision. It starts when the relationship record is written. It reads the relationship, stakeholder profile, goal and money summary records. It is held to the decision rights record. The external relationships agent performs it. It computes relationship review."
export const e12_2_3_2: Element = {
  id: "12.2.3.2", level: 4, parent: E12_2_3,
  pcf_id: 12880,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Relationship, words: "each membership of a trade or industry group" }, {
    expected: proposed([{ record: Relationship }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Relationship }, { record: MoneySummary }], TEMPLATE_DRAFT),
    gap: proposed({ computed: RelationshipReviewComputation, from: E12_2_3_2 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: RelationshipReviewComputation, from: E12_2_3_2 }, TEMPLATE_DRAFT),
    answer: proposed({ decision: JoinKeepOrLeaveDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RelationshipReview, type: "computed", place: "inside", by: RelationshipReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
