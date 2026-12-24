import { E12_2_1, E12_2_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, RelationshipReview, RelationshipReviewComputation, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12871, name: "Monitor relationships"
// APQC PCF 8.0, element 12871, definition: "Analyzing current relationships with government bodies and entities."
// Ours, printed from the slots below, name: "Watch the performance of each government relationship"
// Ours, printed from the slots below, definition: "Watch the performance of each government relationship, so that where each government relationship falls short is seen while there is still time to act. What was expected is stated by the stakeholder profile record. What happened is stated by the relationship record and the meeting record. How far apart the two are is relationship review, which activity 12.2.1.3 computes. Why they differ is stated by relationship review, which activity 12.2.1.3 computes. What is done about it is stated by the relationship record. It starts when the relationship record is written. It reads the relationship, meeting and stakeholder profile records. It is held to the delegation, decision rights and publication policy records. The external relationships agent performs it. It computes relationship review."
export const e12_2_1_3: Element = {
  id: "12.2.1.3", level: 4, parent: E12_2_1,
  pcf_id: 12871,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Relationship, words: "each government relationship" }, {
    expected: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Relationship }, { record: Meeting }], TEMPLATE_DRAFT),
    gap: proposed({ computed: RelationshipReviewComputation, from: E12_2_1_3 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: RelationshipReviewComputation, from: E12_2_1_3 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RelationshipReview, type: "computed", place: "inside", by: RelationshipReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Meeting, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
