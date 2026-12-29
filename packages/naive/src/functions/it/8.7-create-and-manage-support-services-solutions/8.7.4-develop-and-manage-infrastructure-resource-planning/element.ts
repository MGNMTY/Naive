import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_7, E8_7_4_2, E8_7_4_3, E8_7_4_4, E8_7_6, E8_7_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { BudgetRequest, ChangeAsked, InfrastructureCapacity, InfrastructureCapacityComputation, ItAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";

const InfrastructureCapacityCrossedLine = owed("infrastructure-capacity-crossed-line", "trigger", "an event with no module yet", "infrastructure capacity crosses a line");
const BudgetCycleStarted = owed("budget-cycle-started", "trigger", "a schedule with no module yet", "the budget cycle starts");

// APQC PCF 8.0, element 20888, name: "Develop and manage infrastructure resource planning"
// APQC PCF 8.0, element 20888, definition: "Developing and managing the resources required for administration of infrastructure. Manage the IT inventory and assets to meet organization's IT resource capacity."
// Ours, printed from the slots below, name: "Make the plan for the IT infrastructure the business will need"
// Ours, printed from the slots below, definition: "Make the plan for the IT infrastructure the business will need, so that those who work on the IT infrastructure the business will need reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by a change request that activity 8.7.4.4 raises. Who does each part is stated by the team plan record. By when each part is done is stated by the change request record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by infrastructure capacity, which activity 8.7.4.3 computes. Whether it is on course is seen from infrastructure capacity, which activity 8.7.4.2 computes. It is approved only by the decision rights record. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the goal, product, configuration item, fixed asset, spend register, budget, continuity plan, team plan and metric reading records. It is held to the decision rights record. The IT agent performs it. It writes the decision record, metric, requirement, change request, forecast and request records. It raises a change request and a budget request. It computes infrastructure capacity."
export const e8_7_4: Element = {
  id: "8.7.4", level: 3, parent: E8_7,
  pcf_id: 20888,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ConfigurationItem, words: "the IT infrastructure the business will need" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ request: ChangeAsked, raised_by: E8_7_4_4 }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    progress: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InfrastructureCapacity, type: "computed", place: "inside", by: InfrastructureCapacityComputation },
    { record: ChangeAsked, type: "stored", place: "inside" },
    { record: BudgetRequest, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Forecast, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: InfrastructureCapacityCrossedLine },
    { kind: "schedule", ref: BudgetCycleStarted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet organization 's IT resource capacity", DEFINITION_CUE, 0.98),
  arrows: proposed([{"to":E8_7_8,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
