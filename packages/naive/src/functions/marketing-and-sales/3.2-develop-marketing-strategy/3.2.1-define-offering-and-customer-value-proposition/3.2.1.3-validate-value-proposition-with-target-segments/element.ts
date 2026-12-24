import { E3_2_1, E3_2_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile, ValidationInterviewsRequest } from "../../../../shared/owed.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 11171, name: "Validate value proposition with target segments"
// APQC PCF 8.0, element 11171, definition: "Validating the desirability of the perceived value delivered by the organization's offerings, to the targeted customer segment. Substantiate the value of the benefits accrued to the customers through the organization's offerings. Justify the value proposition in light of the targeted segments by gathering feedback (using teaser demonstrations, surveys, interviews, primary research studies, and customer case studies). Corroborate the benefits of the organization's offerings."
// Ours, printed from the slots below, name: "Carry out the assessment of the promise made to each target group"
// Ours, printed from the slots below, definition: "Carry out the assessment of the promise made to each target group, so that whether the promise made to each target group is good enough is known from evidence, and something is done about it. What is looked at is stated by the marketing message record. It is held against the stakeholder profile record. The evidence is stated by the validation interview record and the validation feedback record. What was found is stated by the marketing message record. Who judges is stated by nothing, because no record names who judges whether buyers want what is promised. What is done about it is stated by the marketing message record and a validation interviews request that activity 3.2.1.3 raises. It starts when a segment becomes primary, the value proposition changes, Strategy asks to communicate the vision or Strategy asks to communicate the mission. It reads the marketing message, segment, validation interview and validation feedback records. It is held to the publication policy record and the rule that only a person approves public words. The marketing and sales agent performs it. It writes the marketing message record. It raises a validation interviews request."
export const e3_2_1_3: Element = {
  id: "3.2.1.3", level: 4, parent: E3_2_1,
  pcf_id: 11171,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: MarketingMessage, words: "the promise made to each target group" }, {
    of: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    against: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    found: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who judges whether buyers want what is promised" }, TEMPLATE_DRAFT),
    next: proposed([{ record: MarketingMessage }, { request: ValidationInterviewsRequest, raised_by: E3_2_1_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingMessage, type: "stored", place: "inside" },
    { record: ValidationInterviewsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingMessage, place: "inside" },
    { record: Segment, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
