import { E9_1_3_6, E9_1_5, E9_1_5_1, E9_1_5_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeMixRequest, FinanceAgent, FinancialPerformanceComputation, ProfitabilityComputation } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";

// APQC PCF 8.0, element 10785, name: "Optimize customer and product mix"
// APQC PCF 8.0, element 10785, definition: "Creating the best fit between a product and the end user. Maximize the customer base by providing different products in the market."
// Ours, printed from the slots below, name: "Improve the portfolio of products and customers"
// Ours, printed from the slots below, definition: "Improve the portfolio of products and customers, so that money and time go to the products and customers that serve the business best, and stop going to the rest. What is in it is stated by the product record and the customer account record. Each is judged by financial performance, which activity 9.1.5.1 computes and profitability, which activity 9.1.3.6 computes. How much each one gets is stated by the budget record. How the whole is balanced is stated by a change mix request that activity 9.1.5.4 raises. What leaves it, and why, is stated by a change mix request that activity 9.1.5.4 raises. Who decides is stated by the decision rights record. It starts when a period ends or a new product is proposed. It reads the product, journal entry, forecast, bill of materials, shift schedule, price list and ledger account records. It is held to the decision rights record. The finance agent performs it. It writes the request record."
export const e9_1_5_4: Element = {
  id: "9.1.5.4", level: 4, parent: E9_1_5,
  pcf_id: 10785,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.64), content: proposed("improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Product, words: "products and customers" }, {
    members: proposed([{ record: Product }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    judged_by: proposed([{ computed: FinancialPerformanceComputation, from: E9_1_5_1 }, { computed: ProfitabilityComputation, from: E9_1_3_6 }], TEMPLATE_DRAFT),
    share: proposed({ record: Budget }, TEMPLATE_DRAFT),
    balance: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
    dropped: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: ShiftSchedule, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
