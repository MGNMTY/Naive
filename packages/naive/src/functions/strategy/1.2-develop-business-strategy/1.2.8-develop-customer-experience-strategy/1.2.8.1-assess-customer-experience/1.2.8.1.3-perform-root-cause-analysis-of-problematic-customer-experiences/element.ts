import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_1 } from "../../../../handles.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { Role } from "../../../../../../records/types/role.record.ts";
import { ValidationFeedback } from "../../../../../../records/types/validation-feedback.record.ts";

// APQC PCF 8.0, element 19963, name: "Perform root cause analysis of problematic customer experiences"
// APQC PCF 8.0, element 19963, definition: "Analyzing the core reason for the customer experience/feedback/response about the product/service to take considerable action for better customer experience."
// Ours, printed from the slots below, name: "Find the cause of each issue with how customers experience the business"
// Ours, printed from the slots below, definition: "Find the cause of each issue with how customers experience the business, so that what has gone wrong with how customers experience the business is put right, and does not come back. What went wrong is stated by the validation feedback record and the bug record. Whom it harms, and how badly, is stated by the validation feedback record and the bug record. Why it happened is stated by the customer experience strategy record. What puts it right is stated by the customer experience strategy record. Who answers for it is stated by the role record. That it is over is shown by the bug record. It starts when the customer profile is accepted or bugs cross a line. It reads the validation feedback and bug records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_1_3: Element = {
  id: "1.2.8.1.3", level: 5, parent: E1_2_8_1,
  pcf_id: 19963,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.49), content: proposed("find the cause of", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ValidationFeedback, words: "how customers experience the business" }, {
    what: proposed([{ record: ValidationFeedback }, { record: Bug }], TEMPLATE_DRAFT),
    harmed: proposed([{ record: ValidationFeedback }, { record: Bug }], TEMPLATE_DRAFT),
    cause: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    fix: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    owner: proposed({ record: Role }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Bug }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValidationFeedback, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
