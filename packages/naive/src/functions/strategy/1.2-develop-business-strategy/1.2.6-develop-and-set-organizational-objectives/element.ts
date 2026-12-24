import { BUSINESS } from "../../../../core/element-id.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { GoalTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { ExitCriteriaOfThePhaseControl, LongTermStrategy, MissionAccepted, ObjectivePerformance, ObjectivePerformanceComputation, PeriodEnded, StrategyAgent, VenturePhaseControl } from "../../../shared/owed.ts";
import { E1, E1_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Mission } from "../../../../records/types/mission.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";

const VentureGoal = owed("venture-goal", "record-type", "the function views name it; its schema is not built");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const LongTermStrategyAccepted = owed("long-term-strategy-accepted", "trigger", "an event with no module yet", "the long-term strategy is accepted");

// APQC PCF 8.0, element 10042, name: "Develop and set organizational objectives"
// APQC PCF 8.0, element 10042, definition: "Developing overall goals for the organization that helps in accomplishing its mission. Formulate organization-wide targets in the near to middle term, which will accumulate and propel the organization to realize its long-term objectives, as outlined in Develop an overall mission statement [10037]. Enlist business unit heads or equivalent personnel, in close collaboration with senior management executives."
// Ours, printed from the slots below, name: "Set and follow each goal for the whole business"
// Ours, printed from the slots below, definition: "Set and follow each goal for the whole business, so that everyone working on the whole business can tell what is meant to become true, and whether it has. What is true once it is met is stated by the goal record. The figure that shows it is stated by the goal record. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the mission record and the long term strategy record. It is set, and changed, only by the decision rights record. It starts when the mission is accepted, the long-term strategy is accepted or a period ends. It reads the mission, long term strategy, venture goal, money summary and product market fit records. It is held to the exit criteria of the phase and venture phase records. The strategy agent performs it. It writes the goal record. It computes objective performance."
export const e1_2_6: Element = {
  id: "1.2.6", level: 3, parent: E1_2,
  pcf_id: 10042,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set and follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "the whole business" }, {
    true_when: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measure: proposed({ record: Goal }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed([{ record: Mission }, { record: LongTermStrategy }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Goal, type: "stored", place: "inside" },
    { record: ObjectivePerformance, type: "computed", place: "inside", by: ObjectivePerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: VentureGoal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ExitCriteriaOfThePhaseControl, source: E1 },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MissionAccepted },
    { kind: "event", ref: LongTermStrategyAccepted },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
