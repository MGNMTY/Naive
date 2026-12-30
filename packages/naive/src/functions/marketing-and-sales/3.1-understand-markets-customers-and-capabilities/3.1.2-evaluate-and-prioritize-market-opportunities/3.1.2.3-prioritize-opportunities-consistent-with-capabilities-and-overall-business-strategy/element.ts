import { E3_1_2, E3_1_2_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, LongTermStrategy, OpportunityValue, OpportunityValueComputation } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10118, name: "Prioritize opportunities consistent with capabilities and overall business strategy"
// APQC PCF 8.0, element 10118, definition: "Creating an index of market opportunities and arranging them in order of preference. Prioritize based on the opportunities' adherence to the overall business strategy. Correlate with the competencies and capacities that the organization, as a whole, processes."
// Ours, printed from the slots below, name: "Make the decision about which market opportunities come first"
// Ours, printed from the slots below, definition: "Make the decision about which market opportunities come first, so that the choice about which market opportunities come first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the segment record. What could be chosen is stated by the segment record. The options are judged by the goal record, the long term strategy record, the constraints record and the product capability record. What is known about each option is stated by opportunity value, which activity 3.1.2.1 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the segment record and the marketing plan record. It starts when the opportunity value record is written. It reads the segment, opportunity value, goal, long term strategy, constraints and product capability records. It is held to the decision rights record. The founder performs it. It writes the segment and ranking records."
export const e3_1_2_3: Element = {
  id: "3.1.2.3", level: 4, parent: E3_1_2,
  pcf_id: 10118,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Segment, words: "which market opportunities come first" }, {
    question: proposed({ record: Segment }, TEMPLATE_DRAFT),
    options: proposed({ record: Segment }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: LongTermStrategy }, { record: Constraints }, { record: ProductCapability }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: OpportunityValueComputation, from: E3_1_2_1 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Segment }, { record: MarketingPlan }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Segment, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: OpportunityValue, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
