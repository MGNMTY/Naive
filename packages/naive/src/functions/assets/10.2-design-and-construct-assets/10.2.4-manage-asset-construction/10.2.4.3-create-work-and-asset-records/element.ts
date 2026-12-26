import { E10_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent } from "../../../../shared/owed.ts";
import { AssetCondition } from "../../../../../records/types/asset-condition.record.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19227, name: "Create work and asset records"
// APQC PCF 8.0, element 19227, definition: "Implementing records to include all construction work that has been performed. Include all new or modified construction, and any construction or regulatory issues that might have occurred."
// Ours, printed from the slots below, name: "Record the information about each newly built or altered asset"
// Ours, printed from the slots below, definition: "Record the information about each newly built or altered asset, so that anyone who may see it can rely on what is on record about each newly built or altered asset. What it says is stated by the fixed asset record. Where it comes from is stated by the construction plan record and the work order record. What it is used for is stated by the maintenance plan record. That it is right is shown by the work order record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says how long the entry is kept once the asset is gone. It starts when the work order record is written. It reads the construction plan and work order records. It is held to the permit and decision rights records. The assets agent performs it. It writes the fixed asset and asset condition records."
export const e10_2_4_3: Element = {
  id: "10.2.4.3", level: 4, parent: E10_2_4,
  pcf_id: 19227,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: FixedAsset, words: "each newly built or altered asset" }, {
    holds: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    source: proposed([{ record: ConstructionPlan }, { record: WorkOrder }], TEMPLATE_DRAFT),
    used_for: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    correct: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the entry is kept once the asset is gone" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: AssetCondition, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
