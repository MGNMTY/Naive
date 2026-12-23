import { E3_1_2_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { Competitor } from "../../../../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { MarketAnatomy } from "../../../../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../../../../records/types/market-study.record.ts";
import { Segment } from "../../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 18941, name: "Identify under-served and saturated market segments"
// APQC PCF 8.0, element 18941, definition: "Determining which groups of potential customers do not yet, or already do have access to the product or a service that the company produces or markets. Use those findings to create specialized product offerings and differentiated marketing campaigns."
// Ours, printed from the slots below, name: "Carry out the assessment of the supply each customer group already has"
// Ours, printed from the slots below, definition: "Carry out the assessment of the supply each customer group already has, so that whether the supply each customer group already has is good enough is known from evidence, and something is done about it. What is looked at is stated by the segment record. It is held against the market study record. The evidence is stated by the market anatomy record and the competitor record. What was found is stated by nothing, because a segment has no field that says it is underserved or already full. Who judges is stated by the decision rights record. What is done about it is stated by the segment record. It starts when the opportunity value record is written. It reads the segment, market study and market anatomy records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the segment record."
export const e3_1_2_2_1: Element = {
  id: "3.1.2.2.1", level: 5, parent: E3_1_2_2,
  pcf_id: 18941,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Segment, words: "the supply each customer group already has" }, {
    of: proposed({ record: Segment }, TEMPLATE_DRAFT),
    against: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MarketAnatomy }, { record: Competitor }], TEMPLATE_DRAFT),
    found: proposed({ none: "a segment has no field that says it is underserved or already full" }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Segment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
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
