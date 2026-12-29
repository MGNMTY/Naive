import { E8_1_6, E8_1_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItLandscape, RequirementRequest } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";

// APQC PCF 8.0, element 20646, name: "Manage IT requirements"
// APQC PCF 8.0, element 20646, definition: "Managing the IT requirements for business objectives. Identify the requirements of hardware and software equipment to store, retrieve, transmit, and manipulate data related to business operations. Consider factors such as functional, design, growth phases, and delivery schedule while managing IT requirements."
// Ours, printed from the slots below, name: "Update each requirement of the systems each group works with"
// Ours, printed from the slots below, definition: "Update each requirement of the systems each group works with, so that whoever makes the systems each group works with, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record. What must meet it is stated by the requirement record and a requirement request that activity 8.1.6.5 raises. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the requirement record. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the goal, it landscape, requirement and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the requirement record. It raises a requirement request."
export const e8_1_6_5: Element = {
  id: "8.1.6.5", level: 4, parent: E8_1_6,
  pcf_id: 20646,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("update", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "the systems each group works with" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Goal }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: Requirement }, { request: RequirementRequest, raised_by: E8_1_6_5 }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RequirementRequest, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
