import { E9_4_2, E9_4_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalProjectSpend, CapitalProjectSpendComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { VarianceExplanation } from "../../../../../records/types/variance-explanation.record.ts";

// APQC PCF 8.0, element 10850, name: "Monitor and track capital projects and budget spending"
// APQC PCF 8.0, element 10850, definition: "Evaluating project progress and funds invested. Observe and track significant funds invested on any long-term project. Compare to budget."
// Ours, printed from the slots below, name: "Track the performance of each project's spending against its budget"
// Ours, printed from the slots below, definition: "Track the performance of each project's spending against its budget, so that where each project's spending against its budget falls short is seen while there is still time to act. What was expected is stated by the project record and the budget record. What happened is stated by the journal entry record and the purchase order record. How far apart the two are is capital project spend, which activity 9.4.2.3 computes. Why they differ is stated by the variance explanation record. What is done about it is stated by nothing, because the design names no step for a project that goes over its budget. It starts when the journal entry record is written. It reads the project, journal entry, purchase order and budget records. The finance agent performs it. It writes the variance explanation record. It computes capital project spend."
export const e9_4_2_3: Element = {
  id: "9.4.2.3", level: 4, parent: E9_4_2,
  pcf_id: 10850,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Project, words: "each project's spending against its budget" }, {
    expected: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    happened: proposed([{ record: JournalEntry }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    gap: proposed({ computed: CapitalProjectSpendComputation, from: E9_4_2_3 }, TEMPLATE_DRAFT),
    causes: proposed({ record: VarianceExplanation }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design names no step for a project that goes over its budget" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CapitalProjectSpend, type: "computed", place: "inside", by: CapitalProjectSpendComputation },
    { record: VarianceExplanation, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
