import { E3_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10119, name: "Validate opportunities"
// APQC PCF 8.0, element 10119, definition: "Confirming the practicability and reasonableness of the market opportunities that have been identified. Give substance to the real-time feasibility of the market opportunities."
// Ours, printed from the slots below, name: "Carry out the assessment of a market opportunity's chance of working in practice"
// Ours, printed from the slots below, definition: "Carry out the assessment of a market opportunity's chance of working in practice, so that whether a market opportunity's chance of working in practice is good enough is known from evidence, and something is done about it. What is looked at is stated by the segment record. It is held against the product market fit record and the product capability record. The evidence is stated by the market study record. What was found is stated by the market study record. Who judges is stated by the decision rights record. What is done about it is stated by the segment record. It starts when the segment record is written. It reads the segment, product capability and product market fit records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_2_4: Element = {
  id: "3.1.2.4", level: 4, parent: E3_1_2,
  pcf_id: 10119,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Segment, words: "a market opportunity's chance of working in practice" }, {
    of: proposed({ record: Segment }, TEMPLATE_DRAFT),
    against: proposed([{ record: ProductMarketFit }, { record: ProductCapability }], TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    found: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
