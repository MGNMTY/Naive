import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MaintenanceRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_1, E4_3_1_5 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10315, name: "Plan for preventive maintenance"
// APQC PCF 8.0, element 10315, definition: "Scheduling planned maintenance of the production equipment."
// Ours, printed from the slots below, name: "Raise each request for upkeep of a machine before it breaks down"
// Ours, printed from the slots below, definition: "Raise each request for upkeep of a machine before it breaks down, so that whoever asks for upkeep of a machine before it breaks down gets a fair answer in time. Who asks is stated by a maintenance request that activity 4.3.1.5 raises. What is asked is stated by a maintenance request that activity 4.3.1.5 raises. What entitles them to it is stated by the maintenance plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the production order record and the maintenance plan record. The answer, and why, is stated by the work order record. It starts when the production order record is written. It reads the fixed asset and production order records. It is held to the function switch record. The supply chain agent performs it. It raises a maintenance request."
export const e4_3_1_5: Element = {
  id: "4.3.1.5", level: 4, parent: E4_3_1,
  pcf_id: 10315,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "upkeep of a machine before it breaks down" }, {
    asker: proposed({ request: MaintenanceRequest, raised_by: E4_3_1_5 }, TEMPLATE_DRAFT),
    asked: proposed({ request: MaintenanceRequest, raised_by: E4_3_1_5 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed([{ record: ProductionOrder }, { record: MaintenancePlan }], TEMPLATE_DRAFT),
    answer: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenanceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: ProductionOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
