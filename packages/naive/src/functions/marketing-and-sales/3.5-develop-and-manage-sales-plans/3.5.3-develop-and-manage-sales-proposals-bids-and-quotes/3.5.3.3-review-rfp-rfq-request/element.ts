import { E3_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { IssueQuoteDecision, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11782, name: "Review RFP/RFQ request"
// APQC PCF 8.0, element 11782, definition: "Evaluating individual price and delivery solicitations for their strengths and weaknesses. Analyze how closely the submitted bids respond to the requirements outlined in the RFPs."
// Ours, printed from the slots below, name: "Make the assessment of the work a buyer asks the business to bid for"
// Ours, printed from the slots below, definition: "Make the assessment of the work a buyer asks the business to bid for, so that whether the work a buyer asks the business to bid for is good enough is known from evidence, and something is done about it. What is looked at is stated by the opportunity record. It is held against the product capability record. The evidence is stated by the opportunity record, the product capability record and the risk record. What was found is stated by the issue quote decision. Who judges is stated by the issue quote decision. What is done about it is stated by the issue quote decision. It starts when the opportunity record is written. It reads the opportunity, product capability and risk records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It records the issue quote decision."
export const e3_5_3_3: Element = {
  id: "3.5.3.3", level: 4, parent: E3_5_3,
  pcf_id: 11782,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Opportunity, words: "the work a buyer asks the business to bid for" }, {
    of: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    against: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Opportunity }, { record: ProductCapability }, { record: Risk }], TEMPLATE_DRAFT),
    found: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    by: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    next: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
