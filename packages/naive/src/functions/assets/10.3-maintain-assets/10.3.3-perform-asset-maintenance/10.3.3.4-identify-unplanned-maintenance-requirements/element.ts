import { E10_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetFaultReported, AssetsAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19256, name: "Identify unplanned maintenance requirements"
// APQC PCF 8.0, element 19256, definition: "Realizing potential or current problems with assets that would require unplanned maintenance. Unplanned maintenance is a repair or change that needs to be made that is not preventative or routine."
// Ours, printed from the slots below, name: "Record each request for a repair that no plan foresaw"
// Ours, printed from the slots below, definition: "Record each request for a repair that no plan foresaw, so that whoever asks for a repair that no plan foresaw gets a fair answer in time. Who asks is stated by the work order record. What is asked is stated by the work order record. What entitles them to it is stated by the fixed asset record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the work order record. The answer, and why, is stated by the work order record. It starts when a fault is reported. It reads the work order and fixed asset records. It is held to the decision rights record and the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order record."
export const e10_3_3_4: Element = {
  id: "10.3.3.4", level: 4, parent: E10_3_3,
  pcf_id: 19256,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.44), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: WorkOrder, words: "a repair that no plan foresaw" }, {
    asker: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    asked: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    entitled: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    answer: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: AssetFaultReported }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
