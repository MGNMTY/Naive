import { E6_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent } from "../../../../shared/owed.ts";
import { Activity } from "../../../../../records/types/activity.record.ts";
import { ContactReview } from "../../../../../records/types/contact-review.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Judgment } from "../../../../../records/types/judgment.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10393, name: "Monitor and evaluate quality of customer interactions with customer service representatives"
// APQC PCF 8.0, element 10393, definition: "Tracking and determining the quality of interactions between the customer and customer representatives. Use technology, including artificial intelligence (AI), to record and effectively assess customer representatives' interactions."
// Ours, printed from the slots below, name: "Make the assessment of the treatment customers get from staff"
// Ours, printed from the slots below, definition: "Make the assessment of the treatment customers get from staff, so that whether the treatment customers get from staff is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record. It is held against the support policy record. The evidence is stated by the support case record and the activity record. What was found is stated by the support case record. Who judges is stated by the judgment record. What is done about it is stated by nothing, because no record says what follows when a contact is scored low. It starts when a period starts or the contact forecast moves past capacity. It reads the support case, support policy, interaction and contact review records. It is held to the support policy record. The customer service agent performs it. It writes the contact review record."
export const e6_2_1_4: Element = {
  id: "6.2.1.4", level: 4, parent: E6_2_1,
  pcf_id: 10393,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportCase, words: "the treatment customers get from staff" }, {
    of: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    against: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Activity }], TEMPLATE_DRAFT),
    found: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    by: proposed({ record: Judgment }, TEMPLATE_DRAFT),
    next: proposed({ none: "no record says what follows when a contact is scored low" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ContactReview, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: ContactReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
