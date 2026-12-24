import { E8_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20771, name: "Determine enterprise business information requirements"
// APQC PCF 8.0, element 20771, definition: "Determining strategies to manage the enterprise wide flow of business information and content. Outline the required architecture for information resources."
// Ours, printed from the slots below, name: "List each requirement of the information the business has to hold"
// Ours, printed from the slots below, definition: "List each requirement of the information the business has to hold, so that whoever makes the information the business has to hold, and whoever checks it, mean the same thing by done. What must hold is stated by the venture data model record. Where it comes from is stated by the goal record, the product record and the requirement record. What must meet it is stated by the venture data model record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the requirement record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the goal, product and requirement records. It is held to the decision rights record and the rule that retiring cannot be undone without an override and a reason. The IT agent performs it. It writes the venture data model record."
export const e8_4_2_1: Element = {
  id: "8.4.2.1", level: 4, parent: E8_4_2,
  pcf_id: 20771,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("list", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "the information the business has to hold" }, {
    must_hold: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: Product }, { record: Requirement }], TEMPLATE_DRAFT),
    met_by: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: VentureDataModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage the enterprise wide flow of business information and content", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
