import { E3_1_2, E3_1_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, OpportunityValue, OpportunityValueComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketAnatomy } from "../../../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10116, name: "Quantify market opportunities"
// APQC PCF 8.0, element 10116, definition: "Attaching quantifiable indicators to opportunities that have been identified in the market. Compute estimated figures of the approximate value that can be captured with the provision of existing products/services (i.e., the extent of financial benefits that can be reaped in the market)."
// Ours, printed from the slots below, name: "Work out the assessment of a market opportunity's size and worth"
// Ours, printed from the slots below, definition: "Work out the assessment of a market opportunity's size and worth, so that whether a market opportunity's size and worth is good enough is known from evidence, and something is done about it. What is looked at is stated by the segment record. It is held against nothing, because no record sets the least a market opportunity must be worth. The evidence is stated by the market study record and the market anatomy record. What was found is stated by opportunity value, which activity 3.1.2.1 computes and the segment record. Who judges is stated by the decision rights record. What is done about it is stated by the segment record. It starts when a segment is added, a segment's size changes or a goal changes. It reads the segment, market study and market anatomy records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the segment record. It computes opportunity value."
export const e3_1_2_1: Element = {
  id: "3.1.2.1", level: 4, parent: E3_1_2,
  pcf_id: 10116,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.57), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Segment, words: "a market opportunity's size and worth" }, {
    of: proposed({ record: Segment }, TEMPLATE_DRAFT),
    against: proposed({ none: "no record sets the least a market opportunity must be worth" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MarketStudy }, { record: MarketAnatomy }], TEMPLATE_DRAFT),
    found: proposed([{ computed: OpportunityValueComputation, from: E3_1_2_1 }, { record: Segment }], TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Segment, type: "stored", place: "inside" },
    { record: OpportunityValue, type: "computed", place: "inside", by: OpportunityValueComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: MarketAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
