import { E3_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { IssueQuoteDecision, MarketingAndSalesAgent, MoneySummaryComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";

// APQC PCF 8.0, element 11784, name: "Validate with strategy/business plans"
// APQC PCF 8.0, element 11784, definition: "Assessing the business strategy, forecasted performance, financing and cash flow of the proposals."
// Ours, printed from the slots below, name: "Make the assessment of a bid's fit with the business's plans and cash"
// Ours, printed from the slots below, definition: "Make the assessment of a bid's fit with the business's plans and cash, so that whether a bid's fit with the business's plans and cash is good enough is known from evidence, and something is done about it. What is looked at is stated by the opportunity record. It is held against the goal record and money summary, which activity 9.7.2.1 computes. The evidence is stated by the opportunity record and money summary, which activity 9.7.2.1 computes. What was found is stated by the issue quote decision. Who judges is stated by the issue quote decision. What is done about it is stated by the issue quote decision. It starts when the opportunity record is written. It reads the opportunity and money summary records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It records the issue quote decision."
export const e3_5_3_5: Element = {
  id: "3.5.3.5", level: 4, parent: E3_5_3,
  pcf_id: 11784,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Quote, words: "a bid's fit with the business's plans and cash" }, {
    of: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Opportunity }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    found: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    by: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    next: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
