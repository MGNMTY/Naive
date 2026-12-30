import { E9_1_3_6, E9_1_5, E9_1_5_1, E9_1_5_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeMixRequest, FinanceAgent, FinancialPerformance, FinancialPerformanceComputation, ProfitabilityComputation } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10782, name: "Assess customer and product profitability"
// APQC PCF 8.0, element 10782, definition: "Studying product demand and targeted customer preferences. Study customers' demands or preferences after deducting the cost of delivering the final product."
// Ours, printed from the slots below, name: "Make the assessment of the profit each customer and each product brings"
// Ours, printed from the slots below, definition: "Make the assessment of the profit each customer and each product brings, so that whether the profit each customer and each product brings is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer account record and the product record. It is held against the goal record. The evidence is stated by profitability, which activity 9.1.3.6 computes and the service engagement record. What was found is stated by financial performance, which activity 9.1.5.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by a change mix request that activity 9.1.5.4 raises. It starts when a period ends or a new product is proposed. It reads the journal entry, invoice, ledger account and timesheet records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_1: Element = {
  id: "9.1.5.1", level: 4, parent: E9_1_5,
  pcf_id: 10782,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerAccount, words: "the profit each customer and each product brings" }, {
    of: proposed([{ record: CustomerAccount }, { record: Product }], TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ProfitabilityComputation, from: E9_1_3_6 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    found: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Timesheet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
