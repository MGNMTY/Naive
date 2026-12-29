import { E10_2_3, E10_2_3_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, RetireReplacedAssetRequest } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19234, name: "Renew/Replace assets"
// APQC PCF 8.0, element 19234, definition: "Determining the need to replace existing assets. Be aware of any construction codes and permits that need to be addressed."
// Ours, printed from the slots below, name: "Carry out the project for putting a new item in place of a worn-out one"
// Ours, printed from the slots below, definition: "Carry out the project for putting a new item in place of a worn-out one, so that putting a new item in place of a worn-out one is finished once, on time, for what was agreed. What it makes is stated by the construction plan record. What is in it and out of it is stated by the work order record and a request to retire replaced asset that activity 10.2.3.5 raises. When it starts and ends is stated by the work order record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the construction plan record is written. It reads the construction plan, permit and fixed asset records. It is held to the permit and decision rights records. The assets agent performs it. It writes the work order record. It raises a request to retire replaced asset."
export const e10_2_3_5: Element = {
  id: "10.2.3.5", level: 4, parent: E10_2_3,
  pcf_id: 19234,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "putting a new item in place of a worn-out one" }, {
    result: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    scope: proposed([{ record: WorkOrder }, { request: RetireReplacedAssetRequest, raised_by: E10_2_3_5 }], TEMPLATE_DRAFT),
    dates: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RetireReplacedAssetRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Permit, source: E10_2_3 },
    { ref: DecisionRights, source: E10_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
