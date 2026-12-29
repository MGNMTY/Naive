import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1_4, E10_2_4 } from "../../../assets/handles.ts";
import { E13_1_4 } from "../../../capabilities/handles.ts";
import { E12_4_4 } from "../../../external-relationships/handles.ts";
import { E7_4_3 } from "../../../human-capital/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { FunctionSwitchControl, GoalChanged, InfrastructureRequest, IntakeFinished, ProcedureRequest, ProductionPerformanceComputation, SupplyChainAgent, SupplyChainPlanningSwitchedOn, SupplyChainsOwnApprovedPoliciesControl } from "../../../shared/owed.ts";
import { E4, E4_1, E4_3_1, E4_3_2, E4_3_2_6 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ProductionStrategy } from "../../../../records/types/production-strategy.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const ProductLineChanged = owed("product-line-changed", "trigger", "an event with no module yet", "a product line changes");

// APQC PCF 8.0, element 10221, name: "Develop production and materials strategies"
// APQC PCF 8.0, element 10221, definition: "Creating strategies for production processes, as well as the process of managing materials. Define production and supply constraints. Design a blueprint of the workplace. Establish rules and regulations regarding the employees, outsourcing of services, and the expenditure to be incurred on the manufacturing capital."
// Ours, printed from the slots below, name: "Develop the strategy for how products are made and what goes into them"
// Ours, printed from the slots below, definition: "Develop the strategy for how products are made and what goes into them, so that the separate choices about how products are made and what goes into them pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the production strategy record. The approach chosen is stated by the production strategy record. What it chooses not to do is stated by the constraints record. Why it should work is stated by nothing, because no record says why this way of making products should work. Whether it works is seen from production performance, which activity 4.3.2.6 computes. It is settled, and changed, only by the decision rights record. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the goal, constraints, product, budget, fixed asset and supplier records. It is held to the function switch, decision rights and Supply chain's own approved policies records. The supply chain agent performs it. It writes the production strategy and policy records. It raises a procedure request and an infrastructure request."
export const e4_1_1: Element = {
  id: "4.1.1", level: 3, parent: E4_1,
  pcf_id: 10221,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: ProductionStrategy, words: "how products are made and what goes into them" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    approach: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    grounds: proposed({ none: "no record says why this way of making products should work" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionStrategy, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: ProcedureRequest, type: "stored", place: "inside" },
    { record: InfrastructureRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
    { ref: SupplyChainsOwnApprovedPoliciesControl, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SupplyChainPlanningSwitchedOn },
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: ProductLineChanged },
    { kind: "event", ref: IntakeFinished },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_1_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E4_3_1,"kind":"control"},{"to":E7_4_3,"kind":"control"},{"to":E12_4_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
