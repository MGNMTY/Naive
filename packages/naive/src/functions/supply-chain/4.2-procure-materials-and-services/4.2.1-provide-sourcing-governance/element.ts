import { BUSINESS } from "../../../../core/element-id.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { Governance } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BudgetChanged, ContingencyPlanRequest, FunctionSwitchControl, SpendProfile, SpendProfileComputation, SupplierStatusDecision, SupplyChainAgent, SupplyMatch, SupplyMatchComputation } from "../../../shared/owed.ts";
import { E4_2, E4_2_1_5, E4_2_3, E4_2_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { ProductionStrategy } from "../../../../records/types/production-strategy.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const ProcurementSwitchedOn = owed("procurement-switched-on", "trigger", "an event with no module yet", "a person switches on procuring materials and services");
const SpendProfileCrossedLine = owed("spend-profile-crossed-line", "trigger", "an event with no module yet", "the spend profile crosses a line");

// APQC PCF 8.0, element 10277, name: "Provide sourcing governance"
// APQC PCF 8.0, element 10277, definition: "Creating strategies for procuring materials and services from various sources, and for managing and evaluating categories. Establish a procurement process that describes the approach for obtaining products and purchasing activities. Evaluate the sources. Create sourcing relationships in order to continuously improve. Re-evaluate purchasing activities. Suggested KPIs"
// Ours, printed from the slots below, name: "Provide the governance of whom the business buys from and what it spends"
// Ours, printed from the slots below, definition: "Provide the governance of whom the business buys from and what it spends, so that decisions about whom the business buys from and what it spends are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the supplier status decision and the procurement plan record. Who holds each decision is stated by the decision rights record. Each decision is held to the policy record and the control record. Whether the rules are kept is seen from spend profile, which activity 4.2.1.5 computes and the control test record. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the spend register, budget, goal, purchase order, supplier and production strategy records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan, policy and control records. It raises a contingency plan request. It computes spend profile and supply match."
export const e4_2_1: Element = {
  id: "4.2.1", level: 3, parent: E4_2,
  pcf_id: 10277,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Supplier, words: "whom the business buys from and what it spends" }, {
    decisions: proposed([{ decision: SupplierStatusDecision }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    watching: proposed([{ computed: SpendProfileComputation, from: E4_2_1_5 }, { record: ControlTest }], TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: SpendProfile, type: "computed", place: "inside", by: SpendProfileComputation },
    { record: SupplyMatch, type: "computed", place: "inside", by: SupplyMatchComputation },
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: ContingencyPlanRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProcurementSwitchedOn },
    { kind: "event", ref: BudgetChanged },
    { kind: "event", ref: SpendProfileCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("continuously improve", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E4_2_4,"kind":"control"},{"to":E4_2_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
