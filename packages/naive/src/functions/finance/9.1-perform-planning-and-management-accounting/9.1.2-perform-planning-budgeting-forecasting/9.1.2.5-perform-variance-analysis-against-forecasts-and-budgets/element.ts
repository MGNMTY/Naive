import { E9_1_2, E9_1_2_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetVariance, BudgetVarianceComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { VarianceExplanation } from "../../../../../records/types/variance-explanation.record.ts";

// APQC PCF 8.0, element 20136, name: "Perform variance analysis against forecasts and budgets"
// APQC PCF 8.0, element 20136, definition: "Conducting a quantitative analysis between what was forecasted and budgeted and actual financial behavior."
// Ours, printed from the slots below, name: "Measure the performance of earning and spending against the budget and the forecast"
// Ours, printed from the slots below, definition: "Measure the performance of earning and spending against the budget and the forecast, so that where earning and spending against the budget and the forecast falls short is seen while there is still time to act. What was expected is stated by the budget record and the forecast record. What happened is stated by the journal entry record. How far apart the two are is budget variance, which activity 9.1.2.5 computes. Why they differ is stated by the variance explanation record. What is done about it is stated by the budget record. It starts when the budget record is written, the policy record is written or the forecast record is written. It reads the budget, journal entry, policy and forecast records. It is held to the budget policy and venture phase records. The finance agent performs it. It writes the variance explanation record. It computes budget variance."
export const e9_1_2_5: Element = {
  id: "9.1.2.5", level: 4, parent: E9_1_2,
  pcf_id: 20136,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.42), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Budget, words: "earning and spending against the budget and the forecast" }, {
    expected: proposed([{ record: Budget }, { record: Forecast }], TEMPLATE_DRAFT),
    happened: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    gap: proposed({ computed: BudgetVarianceComputation, from: E9_1_2_5 }, TEMPLATE_DRAFT),
    causes: proposed({ record: VarianceExplanation }, TEMPLATE_DRAFT),
    answer: proposed({ record: Budget }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BudgetVariance, type: "computed", place: "inside", by: BudgetVarianceComputation },
    { record: VarianceExplanation, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
