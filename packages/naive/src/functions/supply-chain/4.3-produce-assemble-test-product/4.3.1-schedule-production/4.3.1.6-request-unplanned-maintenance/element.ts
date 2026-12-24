import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MaintenanceRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_1, E4_3_1_6 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10316, name: "Request unplanned maintenance"
// APQC PCF 8.0, element 10316, definition: "Scheduling requested maintenance in order to address breakdowns where repairs or corrective remedies are needed immediately. Create a scheme for undertaking unplanned maintenance work on equipment/machinery that has come to be in urgent need for it. Express turnaround to redress using specialized personnel."
// Ours, printed from the slots below, name: "Raise each request for urgent repair of a machine that has broken down"
// Ours, printed from the slots below, definition: "Raise each request for urgent repair of a machine that has broken down, so that whoever asks for urgent repair of a machine that has broken down gets a fair answer in time. Who asks is stated by a maintenance request that activity 4.3.1.6 raises. What is asked is stated by a maintenance request that activity 4.3.1.6 raises. What entitles them to it is stated by the fixed asset record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the work order record. The answer, and why, is stated by the work order record. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the fixed asset record. It is held to the function switch record. The supply chain agent performs it. It raises a maintenance request."
export const e4_3_1_6: Element = {
  id: "4.3.1.6", level: 4, parent: E4_3_1,
  pcf_id: 10316,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "urgent repair of a machine that has broken down" }, {
    asker: proposed({ request: MaintenanceRequest, raised_by: E4_3_1_6 }, TEMPLATE_DRAFT),
    asked: proposed({ request: MaintenanceRequest, raised_by: E4_3_1_6 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    answer: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenanceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FixedAsset, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to redress", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
