import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, CustomerInsightComputation, StakeholderProfile, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_2 } from "../../../../handles.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { MarketingBrand } from "../../../../../../records/types/marketing-brand.record.ts";
import { MarketingContent } from "../../../../../../records/types/marketing-content.record.ts";

// APQC PCF 8.0, element 19970, name: "Develop content strategy"
// APQC PCF 8.0, element 19970, definition: "Planning, development, and management of content-written or in other media. Getting the right content to the right user at the right time through strategic planning of content creation, delivery, and governance."
// Ours, printed from the slots below, name: "Develop the strategy for what the business publishes for its customers"
// Ours, printed from the slots below, definition: "Develop the strategy for what the business publishes for its customers, so that the separate choices about what the business publishes for its customers pull the same way. The goal it serves is stated by the customer experience strategy record. What stands in the way is stated by nothing, because no record says what keeps the right words from reaching customers. The approach chosen is stated by the customer experience strategy record. What it chooses not to do is stated by nothing, because no record says what the business chooses not to publish. Why it should work is stated by the stakeholder profile record and the marketing brand record. Whether it works is seen from customer insight, which process 3.3.6 computes. It is settled, and changed, only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, stakeholder profile and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_7: Element = {
  id: "1.2.8.2.7", level: 5, parent: E1_2_8_2,
  pcf_id: 19970,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: MarketingContent, words: "what the business publishes for its customers" }, {
    end: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what keeps the right words from reaching customers" }, TEMPLATE_DRAFT),
    approach: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says what the business chooses not to publish" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: StakeholderProfile }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    progress: proposed({ computed: CustomerInsightComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
