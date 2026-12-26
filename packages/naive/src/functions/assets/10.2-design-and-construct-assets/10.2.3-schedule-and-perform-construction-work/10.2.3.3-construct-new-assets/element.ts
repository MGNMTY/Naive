import { E10_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { SiteDiary } from "../../../../../records/types/site-diary.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19232, name: "Construct new assets"
// APQC PCF 8.0, element 19232, definition: "Building new assets necessary for the organization. Be aware of any construction codes and permits that need to be addressed."
// Ours, printed from the slots below, name: "Carry out the project for a building, room or machine the business does not have yet"
// Ours, printed from the slots below, definition: "Carry out the project for a building, room or machine the business does not have yet, so that a building, room or machine the business does not have yet is finished once, on time, for what was agreed. What it makes is stated by the construction plan record. What is in it and out of it is stated by the construction plan record. When it starts and ends is stated by the work order record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the construction plan record is written. It reads the construction plan, permit and purchase order records. It is held to the permit record. The assets agent performs it. It writes the work order and site diary records."
export const e10_2_3_3: Element = {
  id: "10.2.3.3", level: 4, parent: E10_2_3,
  pcf_id: 19232,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "a building, room or machine the business does not have yet" }, {
    result: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    scope: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: SiteDiary, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
