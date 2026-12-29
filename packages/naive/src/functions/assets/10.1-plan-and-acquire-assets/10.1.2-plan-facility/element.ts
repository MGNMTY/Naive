import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1, E10_2_1, E10_2_2 } from "../../handles.ts";
import { E13_2_3, E13_8_2 } from "../../../capabilities/handles.ts";
import { E9_1_2, E9_4_1 } from "../../../finance/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetsAgent, PlanConstructionRequest, PropertySelectionDecision, PropertyStrategy } from "../../../shared/owed.ts";
import { E1_3_3 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { CostEstimate } from "../../../../records/types/cost-estimate.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../../records/types/property-option.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SiteSurvey } from "../../../../records/types/site-survey.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";
import { WorkplaceLayout } from "../../../../records/types/workplace-layout.record.ts";

const BuildBuyOrLeaseDecisionChoseSpace = owed("build-buy-or-lease-decision-chose-space", "trigger", "an event with no module yet", "the build, buy or lease decision chooses a space");
const TeamOutgrewSpace = owed("team-outgrew-space", "trigger", "an event with no module yet", "the team outgrows the current space");

// APQC PCF 8.0, element 10943, name: "Plan facility"
// APQC PCF 8.0, element 10943, definition: "Recognizing the needs of facility users in order to construct a project proposal that meets those needs."
// Ours, printed from the slots below, name: "Make the plan for choosing the next place to work and getting it ready"
// Ours, printed from the slots below, definition: "Make the plan for choosing the next place to work and getting it ready, so that those who work on choosing the next place to work and getting it ready reach one result by a date, and each knows their part. The result it is meant to reach is stated by the property strategy record. The work that gets there is stated by the property option record and the work order record. Who does each part is stated by the work order record. By when each part is done is stated by the property option record and the work order record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by nothing, because no record says what the choice of a place takes for granted. Whether it is on course is seen from the property option record. It is approved only by the decision rights record. It starts when the build, buy or lease decision chooses a space or the team outgrows the current space. It reads the property strategy, budget, team plan, risk and lease records. It is held to the decision rights record. The assets agent performs it. It writes the property option, property strategy, lease, work order, workplace layout, cost estimate and site survey records. It records the property selection decision. It raises a request to plan construction."
export const e10_1_2: Element = {
  id: "10.1.2", level: 3, parent: E10_1,
  pcf_id: 10943,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: PropertyOption, words: "choosing the next place to work and getting it ready" }, {
    result: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    work: proposed([{ record: PropertyOption }, { record: WorkOrder }], TEMPLATE_DRAFT),
    who: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    dates: proposed([{ record: PropertyOption }, { record: WorkOrder }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the choice of a place takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: PropertyStrategy, type: "stored", place: "inside" },
    { record: Lease, type: "stored", place: "inside" },
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: PropertySelectionDecision, type: "stored", place: "inside" },
    { record: PlanConstructionRequest, type: "stored", place: "inside" },
    { record: WorkplaceLayout, type: "stored", place: "inside" },
    { record: CostEstimate, type: "stored", place: "inside" },
    { record: SiteSurvey, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Lease, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BuildBuyOrLeaseDecisionChoseSpace },
    { kind: "event", ref: TeamOutgrewSpace },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_4_1,"kind":"input"},{"to":E10_2_1,"kind":"input"},{"to":E13_2_3,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E10_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
