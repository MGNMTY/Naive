import { E3_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { IssueQuoteDecision, MarketingAndSalesAgent, MoneySummaryComputation, Profitability, ProfitabilityComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";

// APQC PCF 8.0, element 11789, name: "Conduct profitability analysis"
// APQC PCF 8.0, element 11789, definition: "Reviewing profitability data. Analyze systematically all relevant metrics and parameters. Report findings and make recommendations for changes to operational strategies."
// Ours, printed from the slots below, name: "Make the assessment of the profit a quote would bring"
// Ours, printed from the slots below, definition: "Make the assessment of the profit a quote would bring, so that whether the profit a quote would bring is good enough is known from evidence, and something is done about it. What is looked at is stated by the quote record. It is held against nothing, because no record says how much profit a quote must bring. The evidence is stated by the quote record, profitability, which process 9.1.3 computes and money summary, which activity 9.7.2.1 computes. What was found is stated by the issue quote decision. Who judges is stated by the issue quote decision. What is done about it is stated by the issue quote decision. It starts when the quote record is written. It reads the quote, profitability and money summary records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It records the issue quote decision."
export const e3_5_3_10: Element = {
  id: "3.5.3.10", level: 4, parent: E3_5_3,
  pcf_id: 11789,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Quote, words: "the profit a quote would bring" }, {
    of: proposed({ record: Quote }, TEMPLATE_DRAFT),
    against: proposed({ none: "no record says how much profit a quote must bring" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Quote }, { computed: ProfitabilityComputation }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    found: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    by: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    next: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Profitability, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
