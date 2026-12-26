import { E10_2_2, E10_2_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, CapitalPlan, ConstructionProgressComputation } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { CostEstimate } from "../../../../../records/types/cost-estimate.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 11276, name: "Perform construction performance management"
// APQC PCF 8.0, element 11276, definition: "Managing the construction process to ensure that activates are on task, on budget, and are being performed with safety and quality in mind."
// Ours, printed from the slots below, name: "Set each requirement of a finished stage of a build"
// Ours, printed from the slots below, definition: "Set each requirement of a finished stage of a build, so that whoever makes a finished stage of a build, and whoever checks it, mean the same thing by done. What must hold is stated by the construction plan record. Where it comes from is stated by the capital plan record. What must meet it is stated by the work order record. By when it must hold is stated by the construction plan record. That it holds is shown by construction progress, which activity 10.2.4.1 computes. It is changed or dropped only by the decision rights record. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the construction plan record. It is held to the building codes and the permits the authority sets and decision rights records. The assets agent performs it. It writes the construction plan and cost estimate records."
export const e10_2_2_2: Element = {
  id: "10.2.2.2", level: 4, parent: E10_2_2,
  pcf_id: 11276,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ConstructionPlan, words: "a finished stage of a build" }, {
    must_hold: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    met_by: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    due: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    check: proposed({ computed: ConstructionProgressComputation, from: E10_2_4_1 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ConstructionPlan, type: "stored", place: "inside" },
    { record: CostEstimate, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConstructionPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that activates are on task", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
