import { BUSINESS } from "../../../../core/element-id.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FunctionSwitchControl, SpendProfile, SpendProfileComputation, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4_2, E4_2_1_5, E4_2_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const CategorySpendCrossedLine = owed("category-spend-crossed-line", "trigger", "an event with no module yet", "a category's spend crosses the line set in the procurement plan");
const CategoryReviewDue = owed("category-review-due", "trigger", "a schedule with no module yet", "a category's review falls due");

// APQC PCF 8.0, element 16636, name: "Develop category plan"
// APQC PCF 8.0, element 16636, definition: "Defining sourcing strategies and plans for categories of materials or services to optimize cost, supply continuity, value, and alignment with organizational requirements and market conditions."
// Ours, printed from the slots below, name: "Develop the plan for each group of similar purchases"
// Ours, printed from the slots below, definition: "Develop the plan for each group of similar purchases, so that those who work on each group of similar purchases reach one result by a date, and each knows their part. The result it is meant to reach is stated by the procurement plan record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the procurement plan record and the budget record. What it takes for granted is stated by the forecast record and the procurement plan record. Whether it is on course is seen from spend profile, which activity 4.2.1.5 computes. It is approved only by the decision rights record. It starts when a category's spend crosses the line set in the procurement plan or a category's review falls due. It reads the spend profile, purchase order, supplier, forecast and budget records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_2: Element = {
  id: "4.2.2", level: 3, parent: E4_2,
  pcf_id: 16636,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: ProcurementPlan, words: "each group of similar purchases" }, {
    result: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ProcurementPlan }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Forecast }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: SpendProfileComputation, from: E4_2_1_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SpendProfile, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CategorySpendCrossedLine },
    { kind: "schedule", ref: CategoryReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to optimize cost", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E4_2_4,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
