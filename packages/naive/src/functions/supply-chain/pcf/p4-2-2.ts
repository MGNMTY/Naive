// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_2, E4_2_1_5, E4_2_2, E4_2_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ForecastTemplate, GoalTemplate, PlanTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SpendProfileComputation = owed("spend-profile", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const SpendProfile = owed("spend-profile", "record-type", "a derived record type with no module yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CategoryReviewDue = owed("category-review-due", "trigger", "a schedule with no module yet", "a category's review falls due");
const CategorySpendCrossedLine = owed("category-spend-crossed-line", "trigger", "an event with no module yet", "a category's spend crosses the line set in the procurement plan");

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

// APQC PCF 8.0, element 11470, name: "Analyze category/product positioning and performance"
// APQC PCF 8.0, element 11470, definition: "Analyzing the position and performance of sourcing categories or products based on spend, supplier dynamics, market conditions, and value contribution to inform category planning decisions."
// Ours, printed from the slots below, name: "Make the assessment of each group of similar purchases and its suppliers"
// Ours, printed from the slots below, definition: "Make the assessment of each group of similar purchases and its suppliers, so that whether each group of similar purchases and its suppliers is good enough is known from evidence, and something is done about it. What is looked at is stated by the procurement plan record and the supplier record. It is held against the budget record. The evidence is stated by spend profile, which activity 4.2.1.5 computes and the purchase order record. What was found is stated by the procurement plan record. Who judges is stated by the procurement plan record. What is done about it is stated by the procurement plan record. It starts when a category's spend crosses the line set in the procurement plan or a category's review falls due. It reads the spend profile, purchase order and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_2_1: Element = {
  id: "4.2.2.1", level: 4, parent: E4_2_2,
  pcf_id: 11470,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SpendProfile, words: "each group of similar purchases and its suppliers" }, {
    of: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    against: proposed({ record: Budget }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: SpendProfileComputation, from: E4_2_1_5 }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    found: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendProfile, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to inform category planning decisions", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16637, name: "Forecast demand for each category by market"
// APQC PCF 8.0, element 16637, definition: "Forecasting demand for sourcing categories across relevant markets or consumption channels to support planning, supplier strategy, and capacity alignment."
// Ours, printed from the slots below, name: "Make the forecast of need in each market for each group of similar purchases"
// Ours, printed from the slots below, definition: "Make the forecast of need in each market for each group of similar purchases, so that the business prepares for the need in each market for each group of similar purchases it is likely to see, and learns how far off it was. What is expected is stated by the procurement plan record. The period it is for is stated by the procurement plan record. It is worked out from the forecast record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast does not say how sure its figures are. How far off it turned out is seen from nothing, because nothing yet compares this forecast with what was bought. It starts when a category's spend crosses the line set in the procurement plan or a category's review falls due. It reads the forecast record. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_2_2: Element = {
  id: "4.2.2.2", level: 4, parent: E4_2_2,
  pcf_id: 16637,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: ProcurementPlan, words: "need in each market for each group of similar purchases" }, {
    figure: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    horizon: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    basis: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast does not say how sure its figures are" }, TEMPLATE_DRAFT),
    error: proposed({ none: "nothing yet compares this forecast with what was bought" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Forecast, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16638, name: "Assign revenue and margin targets to each category"
// APQC PCF 8.0, element 16638, definition: "Establishing revenue, cost, and margin targets for sourcing categories to guide category strategy, sourcing decisions, and performance evaluation."
// Ours, printed from the slots below, name: "Set each goal for the cost and margin of each group of similar purchases"
// Ours, printed from the slots below, definition: "Set each goal for the cost and margin of each group of similar purchases, so that everyone working on the cost and margin of each group of similar purchases can tell what is meant to become true, and whether it has. What is true once it is met is stated by the procurement plan record. The figure that shows it is stated by spend profile, which activity 4.2.1.5 computes. The date it is meant for is stated by the procurement plan record. Who answers for it is stated by the procurement plan record. The larger goal it serves is stated by the budget record. It is set, and changed, only by the decision rights record. It starts when a category's spend crosses the line set in the procurement plan or a category's review falls due. It reads the procurement plan and budget records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_2_3: Element = {
  id: "4.2.2.3", level: 4, parent: E4_2_2,
  pcf_id: 16638,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: ProcurementPlan, words: "the cost and margin of each group of similar purchases" }, {
    true_when: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    measure: proposed({ computed: SpendProfileComputation, from: E4_2_1_5 }, TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    serves: proposed({ record: Budget }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to guide category strategy ,", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
