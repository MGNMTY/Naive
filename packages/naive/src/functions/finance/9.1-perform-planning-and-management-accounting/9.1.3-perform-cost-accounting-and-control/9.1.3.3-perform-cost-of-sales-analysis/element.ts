import { E9_1_3, E9_1_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, Profitability, ProfitabilityComputation, ProfitabilityReportDocument } from "../../../../shared/owed.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 10775, name: "Perform cost of sales analysis"
// APQC PCF 8.0, element 10775, definition: "Studying expenses directly associated with product. Analyze the cost of sales, which is the cost of manufacturing products."
// Ours, printed from the slots below, name: "Work out the cost of all goods and services sold in a period"
// Ours, printed from the slots below, definition: "Work out the cost of all goods and services sold in a period, so that the business knows what all goods and services sold in a period really takes, and whether it is worth it. The amount is stated by profitability, which activity 9.1.3.3 computes. What makes it go up or down is stated by the product record, the service offer record and the journal entry record. What it buys is stated by the product record and the service offer record. What it is charged to is stated by the ledger account record. What is done about it is stated by the profitability report record. It starts when the journal entry record is written. It reads the journal entry, ledger account and invoice records. The finance agent performs it. It computes profitability."
export const e9_1_3_3: Element = {
  id: "9.1.3.3", level: 4, parent: E9_1_3,
  pcf_id: 10775,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: LedgerAccount, words: "all goods and services sold in a period" }, {
    amount: proposed({ computed: ProfitabilityComputation, from: E9_1_3_3 }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Product }, { record: ServiceOffer }, { record: JournalEntry }], TEMPLATE_DRAFT),
    buys: proposed([{ record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ record: ProfitabilityReportDocument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
