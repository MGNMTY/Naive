import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BusinessModelGovernanceDecision, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_4_2 } from "../../../handles.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";

// APQC PCF 8.0, element 20952, name: "Accept business model feedback parameters"
// APQC PCF 8.0, element 20952, definition: "Deciding the type of responses, reactions, sentiments and insights that are crucial to be taken into consideration with business model maintenance."
// Ours, printed from the slots below, name: "Settle the classification of feedback on the business model"
// Ours, printed from the slots below, definition: "Settle the classification of feedback on the business model, so that two people put the same feedback on the business model in the same group. The groups are stated by the business model record. Which group is part of which is stated by nothing, because the kinds of feedback stand side by side, and none is part of another. What puts a thing in a group is stated by the business model record. Who relies on it is stated by the business model record. It is changed only by the business model governance decision. It starts when feedback arrives or the business model review set by its maintenance parameters falls due. It reads the business model record. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_2_2: Element = {
  id: "1.4.2.2", level: 4, parent: E1_4_2,
  pcf_id: 20952,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: BusinessModel, words: "feedback on the business model" }, {
    groups: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    order: proposed({ none: "the kinds of feedback stand side by side, and none is part of another" }, TEMPLATE_DRAFT),
    test: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    used_by: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    changed_by: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
