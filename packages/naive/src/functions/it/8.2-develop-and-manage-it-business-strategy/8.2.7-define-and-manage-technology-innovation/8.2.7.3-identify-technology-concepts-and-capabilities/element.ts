import { E8_2_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, PromoteConceptDecision } from "../../../../shared/owed.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";

// APQC PCF 8.0, element 20702, name: "Identify technology concepts and capabilities"
// APQC PCF 8.0, element 20702, definition: "Identification of conceptual elements that define the benefits of technology to business."
// Ours, printed from the slots below, name: "Find each idea for using a new technology in the business"
// Ours, printed from the slots below, definition: "Find each idea for using a new technology in the business, so that a good idea for using a new technology in the business is not lost, and a weak one is dropped early. The thing itself is stated by the promote concept decision. Who had it is stated by the promote concept decision. The need it would meet is stated by the goal record. What it could be worth is stated by the promote concept decision. The cheapest way to find out is stated by the bet record. Whether it is taken up, kept or dropped is stated by the promote concept decision. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the industry anatomy and goal records. It is held to the decision rights record. The IT agent performs it. It records the promote concept decision."
export const e8_2_7_3: Element = {
  id: "8.2.7.3", level: 4, parent: E8_2_7,
  pcf_id: 20702,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: PromoteConceptDecision, words: "using a new technology in the business" }, {
    what: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    from: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    need: proposed({ record: Goal }, TEMPLATE_DRAFT),
    worth: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    test: proposed({ record: Bet }, TEMPLATE_DRAFT),
    fate: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
