import { E9_1_5, E9_1_5_4, E9_1_5_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeMixRequest, FinanceAgent, FinancialPerformance, FinancialPerformanceComputation } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 10786, name: "Track performance of new-customer and product strategies"
// APQC PCF 8.0, element 10786, definition: "Observing the behavior of a new set of customers for different products. Prepare strategies to improve sales and profits."
// Ours, printed from the slots below, name: "Follow the performance of each plan for new customers or new products"
// Ours, printed from the slots below, definition: "Follow the performance of each plan for new customers or new products, so that where each plan for new customers or new products falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by the opportunity record and the customer account record. How far apart the two are is financial performance, which activity 9.1.5.5 computes. Why they differ is stated by the opportunity record. What is done about it is stated by a change mix request that activity 9.1.5.4 raises. It starts when a period ends or a new product is proposed. It reads the goal, invoice, opportunity, journal entry, spend register and ledger account records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_5: Element = {
  id: "9.1.5.5", level: 4, parent: E9_1_5,
  pcf_id: 10786,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.41), content: proposed("follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Goal, words: "each plan for new customers or new products" }, {
    expected: proposed({ record: Goal }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Opportunity }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    gap: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_5 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    answer: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
