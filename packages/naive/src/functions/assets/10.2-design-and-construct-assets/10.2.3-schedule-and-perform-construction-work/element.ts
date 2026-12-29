import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetsAgent, CapitalPlan, ObtainResourcesRequest, RetireReplacedAssetRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ConstructionPlan } from "../../../../records/types/construction-plan.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Permit } from "../../../../records/types/permit.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SiteDiary } from "../../../../records/types/site-diary.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

const BuildApprovedAndPermitsIssued = owed("build-approved-and-permits-issued", "trigger", "an event with no module yet", "the build is approved and its permits are issued");

// APQC PCF 8.0, element 19229, name: "Schedule and perform construction work"
// APQC PCF 8.0, element 19229, definition: "Arranging a timetable for which to perform construction work. Schedule resources to contract assets for new or replacement assets. Reschedule or redesign assets if needed."
// Ours, printed from the slots below, name: "Carry out the project for an approved build"
// Ours, printed from the slots below, definition: "Carry out the project for an approved build, so that an approved build is finished once, on time, for what was agreed. What it makes is stated by the construction plan record. What is in it and out of it is stated by the construction plan record. When it starts and ends is stated by the construction plan record. The money and hours it may use are stated by the capital plan record and the work order record. Who works on it is stated by the construction plan record and the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the build is approved and its permits are issued. It reads the construction plan, permit, supplier, purchase order and fixed asset records. It is held to the permit and decision rights records. The assets agent performs it. It writes the work order, construction plan and site diary records. It raises a request to obtain resources and a request to retire replaced asset."
export const e10_2_3: Element = {
  id: "10.2.3", level: 3, parent: E10_2,
  pcf_id: 19229,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "an approved build" }, {
    result: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    scope: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: CapitalPlan }, { record: WorkOrder }], TEMPLATE_DRAFT),
    people: proposed([{ record: ConstructionPlan }, { record: WorkOrder }], TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: ConstructionPlan, type: "stored", place: "inside" },
    { record: ObtainResourcesRequest, type: "stored", place: "inside" },
    { record: RetireReplacedAssetRequest, type: "stored", place: "inside" },
    { record: SiteDiary, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Permit, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: BuildApprovedAndPermitsIssued }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
