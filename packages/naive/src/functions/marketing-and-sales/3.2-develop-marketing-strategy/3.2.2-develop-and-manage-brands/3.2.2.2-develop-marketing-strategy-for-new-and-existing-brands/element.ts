import { E3_2_2, E3_2_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BrandPerformanceComputation, MarketingAndSalesAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingDesignSystem } from "../../../../../records/types/marketing-design-system.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";
import { Vision } from "../../../../../records/types/vision.record.ts";

// APQC PCF 8.0, element 11446, name: "Develop marketing strategy for new and existing brands"
// APQC PCF 8.0, element 11446, definition: "Defining brand-specific marketing direction, priorities, and strategic choices to support brand introduction, growth, positioning, and ongoing performance within the broader marketing strategy."
// Ours, printed from the slots below, name: "Develop the strategy for each new and existing brand"
// Ours, printed from the slots below, definition: "Develop the strategy for each new and existing brand, so that the separate choices about each new and existing brand pull the same way. The goal it serves is stated by the mission record and the vision record. What stands in the way is stated by nothing, because no record says what holds a brand back. The approach chosen is stated by the marketing design system record. What it chooses not to do is stated by the marketing design system record. Why it should work is stated by the marketing design system record and the stakeholder profile record. Whether it works is seen from brand performance, which activity 3.2.2.4 computes. It is settled, and changed, only by the decision rights record. It starts when the mission changes, the values change, a primary segment changes or a mention arrives. It reads the mission, values, vision, stakeholder profile and segment records. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It writes the marketing design system record."
export const e3_2_2_2: Element = {
  id: "3.2.2.2", level: 4, parent: E3_2_2,
  pcf_id: 11446,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: MarketingDesignSystem, words: "each new and existing brand" }, {
    end: proposed([{ record: Mission }, { record: Vision }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what holds a brand back" }, TEMPLATE_DRAFT),
    approach: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: MarketingDesignSystem }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    progress: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingDesignSystem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Values, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support brand introduction", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
