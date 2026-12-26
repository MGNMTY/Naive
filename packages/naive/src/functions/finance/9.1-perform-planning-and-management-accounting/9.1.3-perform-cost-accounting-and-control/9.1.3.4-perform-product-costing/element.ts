import { E9_1_3, E9_1_3_4, E9_1_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CostDriverMeasuresComputation, FinanceAgent, Profitability, ProfitabilityComputation, ProfitabilityReportDocument } from "../../../../shared/owed.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 10776, name: "Perform product costing"
// APQC PCF 8.0, element 10776, definition: "Studying and finding out the relevant cost center for a product by studying every resource used in its making."
// Ours, printed from the slots below, name: "Work out the cost of making one product or delivering one service"
// Ours, printed from the slots below, definition: "Work out the cost of making one product or delivering one service, so that the business knows what making one product or delivering one service really takes, and whether it is worth it. The amount is stated by profitability, which activity 9.1.3.4 computes. What makes it go up or down is stated by the purchase order record and cost driver measures, which activity 9.1.4.2 computes. What it buys is stated by the product record, the service offer record and the purchase order record. What it is charged to is stated by the ledger account record. What is done about it is stated by the price list record and the profitability report record. It starts when the journal entry record is written. It reads the bill of materials, purchase order, pay run, ledger account, journal entry, metric reading and price list records. The finance agent performs it. It computes profitability."
export const e9_1_3_4: Element = {
  id: "9.1.3.4", level: 4, parent: E9_1_3,
  pcf_id: 10776,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Product, words: "making one product or delivering one service" }, {
    amount: proposed({ computed: ProfitabilityComputation, from: E9_1_3_4 }, TEMPLATE_DRAFT),
    cause: proposed([{ record: PurchaseOrder }, { computed: CostDriverMeasuresComputation, from: E9_1_4_2 }], TEMPLATE_DRAFT),
    buys: proposed([{ record: Product }, { record: ServiceOffer }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed([{ record: PriceList }, { record: ProfitabilityReportDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
