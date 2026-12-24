import { E10_3_1_2, E10_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MaintenanceForecastComputation, WorkOrderFinished } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19249, name: "Update work and asset records"
// APQC PCF 8.0, element 19249, definition: "Modifying existing maintenance records to include all new work that has been performed, what assets were serviced, and any issues that might have arisen."
// Ours, printed from the slots below, name: "Update the information about an asset after work was done on it"
// Ours, printed from the slots below, definition: "Update the information about an asset after work was done on it, so that anyone who may see it can rely on what is on record about an asset after work was done on it. What it says is stated by the fixed asset record. Where it comes from is stated by the work order record. What it is used for is stated by maintenance forecast, which activity 10.3.1.2 computes. That it is right is shown by the work order record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says how long an asset's history is kept. It starts when a work order finishes. It reads the work order and fixed asset records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the fixed asset record."
export const e10_3_2_4: Element = {
  id: "10.3.2.4", level: 4, parent: E10_3_2,
  pcf_id: 19249,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("update", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: FixedAsset, words: "an asset after work was done on it" }, {
    holds: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    source: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: MaintenanceForecastComputation, from: E10_3_1_2 }, TEMPLATE_DRAFT),
    correct: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long an asset's history is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FixedAsset, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: WorkOrderFinished }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
