import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { VisionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StakeholderProfile, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_2 } from "../../../../handles.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { MarketingBrand } from "../../../../../../records/types/marketing-brand.record.ts";
import { ValidationFeedback } from "../../../../../../records/types/validation-feedback.record.ts";
import { ValidationProblem } from "../../../../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 19967, name: "Define a vision for the customer experience"
// APQC PCF 8.0, element 19967, definition: "Establishing a direction and vision on how the organization behaves towards customers in a consistent, effective way. The key attributes for customer experience vision consists of emotional connection, commitments and expectations, compelling value proposition, and ease of understanding the organization's behavior."
// Ours, printed from the slots below, name: "Write down the vision of the customer experience"
// Ours, printed from the slots below, definition: "Write down the vision of the customer experience, so that anyone who chooses for the customer experience can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the customer experience strategy record. The date it is meant for is stated by nothing, because no record gives a date for the experience the business means to reach. Why this end was chosen is stated by the stakeholder profile record, the validation problem record and the marketing brand record. How it is seen to come closer is the validation feedback record. It is settled, and changed, only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile, validation problem and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_4: Element = {
  id: "1.2.8.2.4", level: 5, parent: E1_2_8_2,
  pcf_id: 19967,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(VisionTemplate, { of: CustomerExperienceStrategy, words: "the customer experience" }, {
    end_state: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    horizon: proposed({ none: "no record gives a date for the experience the business means to reach" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: StakeholderProfile }, { record: ValidationProblem }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    progress: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
