import { E9_1_2, E9_1_2_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetVarianceComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 10773, name: "Prepare periodic financial forecasts"
// APQC PCF 8.0, element 10773, definition: "Creating estimates of the projected income and expenses required over a predetermined time frame. Develop the projections of profit and loss statements, balance sheets, and the cash flow forecast."
// Ours, printed from the slots below, name: "Prepare the forecast of income, costs and cash"
// Ours, printed from the slots below, definition: "Prepare the forecast of income, costs and cash, so that the business prepares for the income, costs and cash it is likely to see, and learns how far off it was. What is expected is stated by the forecast record. The period it is for is stated by the forecast record. It is worked out from the journal entry record, the opportunity record, the people record and the validation pricing record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast holds scenarios and no range or likelihood. How far off it turned out is seen from budget variance, which activity 9.1.2.5 computes. It starts when the budget record is written. It reads the budget, journal entry, money summary, opportunity, product, validation pricing and people records. It is held to the budget policy and venture phase records. The finance agent performs it. It writes the forecast record."
export const e9_1_2_4: Element = {
  id: "9.1.2.4", level: 4, parent: E9_1_2,
  pcf_id: 10773,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: MoneySummary, words: "income, costs and cash" }, {
    figure: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ record: JournalEntry }, { record: Opportunity }, { record: People }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast holds scenarios and no range or likelihood" }, TEMPLATE_DRAFT),
    error: proposed({ computed: BudgetVarianceComputation, from: E9_1_2_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Forecast, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
