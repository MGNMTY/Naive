import { E9_1_3, E9_1_3_5, E9_1_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CostDriverMeasuresComputation, CostVariance, CostVarianceComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { VarianceExplanation } from "../../../../../records/types/variance-explanation.record.ts";

// APQC PCF 8.0, element 10777, name: "Perform variance analysis"
// APQC PCF 8.0, element 10777, definition: "Discovering the changes between forecasted and actual costing. Analyze actual and planned behavior by reviewing the amount of a variance on a trend line in order to maintain control over a business."
// Ours, printed from the slots below, name: "Explain the performance of actual costs against planned costs"
// Ours, printed from the slots below, definition: "Explain the performance of actual costs against planned costs, so that where actual costs against planned costs falls short is seen while there is still time to act. What was expected is stated by the budget record. What happened is stated by the journal entry record. How far apart the two are is cost variance, which activity 9.1.3.5 computes. Why they differ is stated by cost driver measures, which activity 9.1.4.2 computes. What is done about it is stated by the spend register record and the budget record. It starts when the journal entry record is written. It reads the bill of materials, production order, journal entry, invoice, policy and ledger account records. The finance agent performs it. It writes the variance explanation record. It computes cost variance."
export const e9_1_3_5: Element = {
  id: "9.1.3.5", level: 4, parent: E9_1_3,
  pcf_id: 10777,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("explain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Budget, words: "actual costs against planned costs" }, {
    expected: proposed({ record: Budget }, TEMPLATE_DRAFT),
    happened: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    gap: proposed({ computed: CostVarianceComputation, from: E9_1_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    answer: proposed([{ record: SpendRegister }, { record: Budget }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CostVariance, type: "computed", place: "inside", by: CostVarianceComputation },
    { record: VarianceExplanation, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Policy, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
