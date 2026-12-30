import { E9_1_5, E9_1_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, FinancialPerformance, FinancialPerformanceComputation } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 10783, name: "Evaluate new products"
// APQC PCF 8.0, element 10783, definition: "Checking demand about a specific product by a customer segment. Conduct a detailed study--or research a customer behavior or preference for a product--in order to determine its production and profitability in a specific market."
// Ours, printed from the slots below, name: "Make the assessment of the money a new product is likely to make"
// Ours, printed from the slots below, definition: "Make the assessment of the money a new product is likely to make, so that whether the money a new product is likely to make is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record. It is held against the goal record. The evidence is stated by the opportunity record and the validation pricing record. What was found is stated by financial performance, which activity 9.1.5.2 computes. Who judges is stated by the activity assignments record. What is done about it is stated by nothing, because no decision on a new product names this figure as its ground. It starts when a period ends or a new product is proposed. It reads the validation pricing, forecast, project and goal records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_2: Element = {
  id: "9.1.5.2", level: 4, parent: E9_1_5,
  pcf_id: 10783,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "the money a new product is likely to make" }, {
    of: proposed({ record: Product }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Opportunity }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    found: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_2 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ none: "no decision on a new product names this figure as its ground" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValidationPricing, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("determine its production", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
