import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SpendProfile, SpendProfileComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_1, E4_2_1_5 } from "../../../handles.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";

// APQC PCF 8.0, element 10286, name: "Seek opportunities to improve efficiency and value"
// APQC PCF 8.0, element 10286, definition: "Seeking the most efficient sourcing and procurement opportunities."
// Ours, printed from the slots below, name: "Look for each idea for buying for less or getting more for the money"
// Ours, printed from the slots below, definition: "Look for each idea for buying for less or getting more for the money, so that a good idea for buying for less or getting more for the money is not lost, and a weak one is dropped early. The thing itself is stated by the procurement plan record. Who had it is stated by nothing, because no record says who had the idea. The need it would meet is stated by spend profile, which activity 4.2.1.5 computes. What it could be worth is stated by the procurement plan record. The cheapest way to find out is stated by nothing, because no record says how to try a saving out cheaply first. Whether it is taken up, kept or dropped is stated by the procurement plan record. It starts when the spend profile record is written. It reads the procurement plan and spend profile records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_1_6: Element = {
  id: "4.2.1.6", level: 4, parent: E4_2_1,
  pcf_id: 10286,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("look for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: ProcurementPlan, words: "buying for less or getting more for the money" }, {
    what: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    from: proposed({ none: "no record says who had the idea" }, TEMPLATE_DRAFT),
    need: proposed({ computed: SpendProfileComputation, from: E4_2_1_5 }, TEMPLATE_DRAFT),
    worth: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how to try a saving out cheaply first" }, TEMPLATE_DRAFT),
    fate: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: SpendProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
