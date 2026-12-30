import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_2, E10_2_4, E10_2_4_1 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ApproveBuildDecision, AssetsAgent, BuildingCodesControl, CapitalPlan, ConstructionProgressComputation, PropertyStrategy } from "../../../shared/owed.ts";
import { E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { ConstructionPlan } from "../../../../records/types/construction-plan.record.ts";
import { CostEstimate } from "../../../../records/types/cost-estimate.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { Permit } from "../../../../records/types/permit.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const CapitalPlanLineNeedsBuild = owed("capital-plan-line-needs-build", "trigger", "an event with no module yet", "a capital plan line needs something built, fitted out or modified");
const ConstructionPlanningRequested = owed("construction-planning-requested", "trigger", "a request with no module yet", "a request from Plan facility needs something built, fitted out or modified");

// APQC PCF 8.0, element 20139, name: "Design and plan asset construction"
// APQC PCF 8.0, element 20139, definition: "Outlining the steps and strategies needed to construct assets. Verify that all regulations are adhered to and that all permissions have been granted. Organize and plan for resources to complete construction."
// Ours, printed from the slots below, name: "Draw up the plan for a build, from its design to its permits"
// Ours, printed from the slots below, definition: "Draw up the plan for a build, from its design to its permits, so that those who work on a build, from its design to its permits reach one result by a date, and each knows their part. The result it is meant to reach is stated by the capital plan record. The work that gets there is stated by the construction plan record. Who does each part is stated by the construction plan record. By when each part is done is stated by the construction plan record. The money and hours it may use are stated by the capital plan record. What it takes for granted is stated by the supplier record and the risk record. Whether it is on course is seen from construction progress, which activity 10.2.4.1 computes. It is approved only by the approve build decision. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the capital plan, property strategy, lease, fixed asset, supplier, risk, product and maintenance plan records. It is held to the building codes and the permits the authority sets and decision rights records. The assets agent performs it. It writes the construction plan, permit, cost estimate and decision record records. It records the approve build decision."
export const e10_2_2: Element = {
  id: "10.2.2", level: 3, parent: E10_2,
  pcf_id: 20139,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ConstructionPlan, words: "a build, from its design to its permits" }, {
    result: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Supplier }, { record: Risk }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ConstructionProgressComputation, from: E10_2_4_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ decision: ApproveBuildDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ConstructionPlan, type: "stored", place: "inside" },
    { record: Permit, type: "stored", place: "inside" },
    { record: ApproveBuildDecision, type: "stored", place: "inside" },
    { record: CostEstimate, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: PropertyStrategy, place: "inside" },
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Product, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: BuildingCodesControl, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapitalPlanLineNeedsBuild },
    { kind: "request", ref: ConstructionPlanningRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to construct assets", DEFINITION_CUE, 0.76, ["grounded"]),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E10_2_4,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
