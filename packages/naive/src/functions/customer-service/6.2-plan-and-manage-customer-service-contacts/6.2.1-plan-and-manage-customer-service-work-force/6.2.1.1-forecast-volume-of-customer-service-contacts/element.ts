import { E6_2_1, E6_2_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContactForecast, ContactForecastComputation, CustomerServiceAgent } from "../../../../shared/owed.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10390, name: "Forecast volume of customer service contacts"
// APQC PCF 8.0, element 10390, definition: "Projecting the total workforce required to service customer service inquiries in order to effectively predict the volume of vendor contracts required. Estimate the number of the customer service contracts in an agreed-upon time frame in order to strategically maintain the workforce necessitated for customer inquires. Analyze historical data around customer service contracts, the universe of customer inquiries, frequency of inquiries, servicing capability (per head) of the employees, etc."
// Ours, printed from the slots below, name: "Make the forecast of customer contacts"
// Ours, printed from the slots below, definition: "Make the forecast of customer contacts, so that the business prepares for the customer contacts it is likely to see, and learns how far off it was. What is expected is stated by contact forecast, which activity 6.2.1.1 computes. The period it is for is stated by contact forecast, which activity 6.2.1.1 computes. It is worked out from the support case record. What it takes for granted is stated by the support policy record and the product record. The certainty is stated by nothing, because the forecast gives one figure and no range around it. How far off it turned out is seen from contact forecast, which activity 6.2.1.1 computes and the support case record. It starts when a period starts or the contact forecast moves past capacity. It reads the support case, support policy, product and timesheet records. It is held to the support policy record. The customer service agent performs it. It writes the forecast record. It computes contact forecast."
export const e6_2_1_1: Element = {
  id: "6.2.1.1", level: 4, parent: E6_2_1,
  pcf_id: 10390,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: SupportCase, words: "customer contacts" }, {
    figure: proposed({ computed: ContactForecastComputation, from: E6_2_1_1 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: ContactForecastComputation, from: E6_2_1_1 }, TEMPLATE_DRAFT),
    basis: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    assumes: proposed([{ record: SupportPolicy }, { record: Product }], TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast gives one figure and no range around it" }, TEMPLATE_DRAFT),
    error: proposed([{ computed: ContactForecastComputation, from: E6_2_1_1 }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContactForecast, type: "computed", place: "inside", by: ContactForecastComputation },
    { record: Forecast, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Timesheet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("strategically maintain the workforce necessitated for customer inquires", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
