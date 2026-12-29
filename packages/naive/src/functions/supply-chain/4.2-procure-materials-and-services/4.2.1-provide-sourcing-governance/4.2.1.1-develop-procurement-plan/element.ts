import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SpendProfileComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_1, E4_2_1_5 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";

// APQC PCF 8.0, element 10281, name: "Develop procurement plan"
// APQC PCF 8.0, element 10281, definition: "Creating a plan for procuring materials and services. Plan what to buy, when, and from what sources. Include project requirements, the procurement team, the justification for the procurement, a timeline of events, and an explanation of the supplier selection process. Outline specific actions to start and complete purchases in order to adhere to best practices."
// Ours, printed from the slots below, name: "Develop the plan for what to buy, when and from whom"
// Ours, printed from the slots below, definition: "Develop the plan for what to buy, when and from whom, so that those who work on what to buy, when and from whom reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record and the production strategy record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the budget record and the procurement plan record. What it takes for granted is stated by the production strategy record and the procurement plan record. Whether it is on course is seen from spend profile, which activity 4.2.1.5 computes. It is approved only by the decision rights record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the goal, budget and production strategy records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_1_1: Element = {
  id: "4.2.1.1", level: 4, parent: E4_2_1,
  pcf_id: 10281,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: PurchaseOrder, words: "what to buy, when and from whom" }, {
    result: proposed([{ record: Goal }, { record: ProductionStrategy }], TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    assumptions: proposed([{ record: ProductionStrategy }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: SpendProfileComputation, from: E4_2_1_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
