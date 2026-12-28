import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_1 } from "../../../handles.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10282, name: "Clarify purchasing requirements"
// APQC PCF 8.0, element 10282, definition: "Defining the purchasing requirements for materials and services. Specify the exact inventory required for the production process. Create a specific quotation for all the sources in order to avoid any duplication or overlap."
// Ours, printed from the slots below, name: "Clarify each requirement of any purchase for the business"
// Ours, printed from the slots below, definition: "Clarify each requirement of any purchase for the business, so that whoever makes any purchase for the business, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record and the policy record. Where it comes from is stated by the production strategy record. What must meet it is stated by the supplier record and the purchase order record. By when it must hold is stated by the procurement plan record. That it holds is shown by the control test record. It is changed or dropped only by the decision rights record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the procurement plan and production strategy records. It is held to the decision rights record. The supply chain agent performs it. It writes the procurement plan, policy and control records."
export const e4_2_1_2: Element = {
  id: "4.2.1.2", level: 4, parent: E4_2_1,
  pcf_id: 10282,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("clarify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProcurementPlan, words: "any purchase for the business" }, {
    must_hold: proposed([{ record: ProcurementPlan }, { record: Policy }], TEMPLATE_DRAFT),
    asked_by: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: Supplier }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("avoid any duplication", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
