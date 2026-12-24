import { E9_2_3_4, E9_6_1_7, E9_7_2, E9_7_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, MoneySummaryComputation, Payables, PayablesComputation, Receivables, ReceivablesComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 10896, name: "Develop cash flow forecasts"
// APQC PCF 8.0, element 10896, definition: "Preparing forecasts for the cash generated or used by the organization."
// Ours, printed from the slots below, name: "Make the forecast of cash coming in and going out"
// Ours, printed from the slots below, definition: "Make the forecast of cash coming in and going out, so that the business prepares for the cash coming in and going out it is likely to see, and learns how far off it was. What is expected is stated by the forecast record. The period it is for is stated by the forecast record. It is worked out from money summary, which activity 9.7.2.1 computes, payables, which activity 9.6.1.7 computes, receivables, which activity 9.2.3.4 computes and the budget record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast record holds one figure for each line and nothing on how sure it is. How far off it turned out is seen from money summary, which activity 9.7.2.1 computes. It starts when the money summary record is written. It reads the money summary, payables, receivables, invoice and budget records. It is held to the treasury policy and decision rights records. The finance agent performs it. It writes the forecast record."
export const e9_7_2_4: Element = {
  id: "9.7.2.4", level: 4, parent: E9_7_2,
  pcf_id: 10896,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Forecast, words: "cash coming in and going out" }, {
    figure: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ computed: MoneySummaryComputation, from: E9_7_2_1 }, { computed: PayablesComputation, from: E9_6_1_7 }, { computed: ReceivablesComputation, from: E9_2_3_4 }, { record: Budget }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast record holds one figure for each line and nothing on how sure it is" }, TEMPLATE_DRAFT),
    error: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Forecast, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
