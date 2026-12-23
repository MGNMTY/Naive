import { E8_2_2, E8_2_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItMeasuresAndAllocationDecision, ItSpendComputation, ItValueCriteriaDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20662, name: "Determine IT portfolio investment balance"
// APQC PCF 8.0, element 20662, definition: "Determining the uninvested amount out of the total approved amount for overall IT management, IT investments, projects, and activities."
// Ours, printed from the slots below, name: "Split the budget for running, growing and changing IT"
// Ours, printed from the slots below, definition: "Split the budget for running, growing and changing IT, so that what is spent on running, growing and changing IT is decided before it is spent. What the money is for is stated by the IT value criteria decision. How much is stated by the budget record. The period it covers is stated by the budget record. What has been spent is seen from it spend, which activity 8.2.5.4 computes. What follows when it is overspent is stated by the IT measures and allocation decision. It is approved, and changed, only by the decision rights record. It starts when a business case is decided, a technology concept is promoted or the budget changes. It reads the budget, spend register and project records. It is held to the decision rights record. The founder performs it. It records the IT value criteria decision."
export const e8_2_2_2: Element = {
  id: "8.2.2.2", level: 4, parent: E8_2_2,
  pcf_id: 20662,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("split", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: Budget, words: "running, growing and changing IT" }, {
    for: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    amount: proposed({ record: Budget }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ computed: ItSpendComputation, from: E8_2_5_4 }, TEMPLATE_DRAFT),
    over: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItValueCriteriaDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
