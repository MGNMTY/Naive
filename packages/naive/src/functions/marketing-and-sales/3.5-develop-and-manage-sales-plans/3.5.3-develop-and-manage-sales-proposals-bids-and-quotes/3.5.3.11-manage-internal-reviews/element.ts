import { E3_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 20016, name: "Manage internal reviews"
// APQC PCF 8.0, element 20016, definition: "Overseeing the internal review process."
// Ours, printed from the slots below, name: "Make the assessment of a finished quote before approval"
// Ours, printed from the slots below, definition: "Make the assessment of a finished quote before approval, so that whether a finished quote before approval is good enough is known from evidence, and something is done about it. What is looked at is stated by the quote record. It is held against the risk record and the obligation record. The evidence is stated by the quote record, the risk record and the obligation record. What was found is stated by the decision record. Who judges is stated by the decision record. What is done about it is stated by the decision record. It starts when the opportunity record is written or the quote record is written. It reads the opportunity, quote, risk and obligation records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the meeting record."
export const e3_5_3_11: Element = {
  id: "3.5.3.11", level: 4, parent: E3_5_3,
  pcf_id: 20016,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Quote, words: "a finished quote before approval" }, {
    of: proposed({ record: Quote }, TEMPLATE_DRAFT),
    against: proposed([{ record: Risk }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Quote }, { record: Risk }, { record: Obligation }], TEMPLATE_DRAFT),
    found: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    next: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Meeting, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Quote, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
