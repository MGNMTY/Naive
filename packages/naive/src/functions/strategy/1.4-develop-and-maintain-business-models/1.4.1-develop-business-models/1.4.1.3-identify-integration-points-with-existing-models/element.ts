import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StrategyAgent } from "../../../../shared/owed.ts";
import { E1_4_1 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";

// APQC PCF 8.0, element 20948, name: "Identify integration points with existing models"
// APQC PCF 8.0, element 20948, definition: "Ensuring coherence with pre-existing models to avoid contradictions between models. Make sure that all models represent the same long-term vision."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between the business model and the plans other functions keep"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between the business model and the plans other functions keep, so that whether the fit between the business model and the plans other functions keep is good enough is known from evidence, and something is done about it. What is looked at is stated by the business model record. It is held against the product record and the budget record. The evidence is stated by the product record and the budget record. What was found is stated by the business model record. Who judges is stated by the role record. What is done about it is stated by the business model record. It starts when the value proposition is accepted. It reads the business model, product and budget records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_1_3: Element = {
  id: "1.4.1.3", level: 4, parent: E1_4_1,
  pcf_id: 20948,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: BusinessModel, words: "the fit between the business model and the plans other functions keep" }, {
    of: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    against: proposed([{ record: Product }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: Budget }], TEMPLATE_DRAFT),
    found: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
