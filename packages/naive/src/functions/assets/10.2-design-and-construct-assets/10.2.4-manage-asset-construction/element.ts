import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_2, E10_2_4_4 } from "../../handles.ts";
import { E13_3_2, E13_3_3, E13_7_3 } from "../../../capabilities/handles.ts";
import { E9_3_3, E9_4_2 } from "../../../finance/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ControlTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetsAgent, ConstructionProgress, ConstructionProgressComputation, ReportHazardRequest, WorkOrderFinished } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AccessGrant } from "../../../../records/types/access-grant.record.ts";
import { AssetCondition } from "../../../../records/types/asset-condition.record.ts";
import { ConstructionPlan } from "../../../../records/types/construction-plan.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Permit } from "../../../../records/types/permit.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

const ConstructionMilestoneReached = owed("construction-milestone-reached", "trigger", "an event with no module yet", "a construction milestone is reached");
const ConstructionInspectionDue = owed("construction-inspection-due", "trigger", "a schedule with no module yet", "an inspection falls due");

// APQC PCF 8.0, element 19224, name: "Manage asset construction"
// APQC PCF 8.0, element 19224, definition: "Overseeing the performance and quality of work. Assure that records are maintained throughout the construction process. Adhere to all safety, security, and access regulations set forth by the organization and all government standards."
// Ours, printed from the slots below, name: "Run the controls on a build under way"
// Ours, printed from the slots below, definition: "Run the controls on a build under way, so that a mistake or a fraud in a build under way is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the construction plan record and the permit record. It is performed by the construction plan record. When it runs is stated by the construction plan record and the permit record. That it ran is shown by the work order record and the permit record. What follows when it fails is stated by the work order record and a report hazard request that activity 10.2.4.4 raises. It starts when a construction milestone is reached, an inspection falls due or a work order finishes. It reads the construction plan, permit, work order and risk records. It is held to the permit and decision rights records. The assets agent performs it. It writes the fixed asset, work order, permit, access grant and asset condition records. It raises a report hazard request. It computes construction progress."
export const e10_2_4: Element = {
  id: "10.2.4", level: 3, parent: E10_2,
  pcf_id: 19224,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: WorkOrder, words: "a build under way" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed([{ record: ConstructionPlan }, { record: Permit }], TEMPLATE_DRAFT),
    by: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    when: proposed([{ record: ConstructionPlan }, { record: Permit }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: WorkOrder }, { record: Permit }], TEMPLATE_DRAFT),
    failed: proposed([{ record: WorkOrder }, { request: ReportHazardRequest, raised_by: E10_2_4_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: Permit, type: "stored", place: "inside" },
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: ConstructionProgress, type: "computed", place: "inside", by: ConstructionProgressComputation },
    { record: ReportHazardRequest, type: "stored", place: "inside" },
    { record: AssetCondition, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Permit, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ConstructionMilestoneReached },
    { kind: "schedule", ref: ConstructionInspectionDue },
    { kind: "event", ref: WorkOrderFinished },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E9_4_2,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
