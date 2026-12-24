import { E9_1_4_2, E9_1_5, E9_1_5_3, E9_1_5_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeMixRequest, CostDriverMeasures, CostDriverMeasuresComputation, FinanceAgent, FinancialPerformance, FinancialPerformanceComputation, Profitability } from "../../../../shared/owed.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 10784, name: "Perform life cycle costing"
// APQC PCF 8.0, element 10784, definition: "Determining the cost of delivering an end product at different stages of production. Study the total life cycle of a product/process to determine how much revenue and production cost will be incurred at every stage in order to make strategic decisions."
// Ours, printed from the slots below, name: "Work out the cost of each product over its whole life"
// Ours, printed from the slots below, definition: "Work out the cost of each product over its whole life, so that the business knows what each product over its whole life really takes, and whether it is worth it. The amount is stated by financial performance, which activity 9.1.5.3 computes. What makes it go up or down is stated by cost driver measures, which activity 9.1.4.2 computes and the product record. What it buys is stated by the product record. What it is charged to is stated by the ledger account record. What is done about it is stated by a change mix request that activity 9.1.5.4 raises. It starts when a period ends or a new product is proposed. It reads the profitability, cost driver measures and product records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_3: Element = {
  id: "9.1.5.3", level: 4, parent: E9_1_5,
  pcf_id: 10784,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Product, words: "each product over its whole life" }, {
    amount: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_3 }, TEMPLATE_DRAFT),
    cause: proposed([{ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, { record: Product }], TEMPLATE_DRAFT),
    buys: proposed({ record: Product }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Profitability, place: "inside" },
    { record: CostDriverMeasures, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
