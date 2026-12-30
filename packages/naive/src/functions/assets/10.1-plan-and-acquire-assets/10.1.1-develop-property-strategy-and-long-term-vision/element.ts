import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1, E10_1_3, E10_1_4, E10_3_2, E10_3_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate, VisionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetsAgent, BuildBuyOrLeaseDecision, GoalChanged, InitiativeChanged, PropertyStrategy, TeamPlanChanged, VenturePhaseControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../../records/types/property-option.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

const SpacePositionMissingAtIntake = owed("space-position-missing-at-intake", "trigger", "an event with no module yet", "intake finds no position on space");

// APQC PCF 8.0, element 10941, name: "Develop property strategy and long term vision"
// APQC PCF 8.0, element 10941, definition: "Strategizing a long-term vision for managing properties. Prepare strategies and a long- term vision for managing purchased/retained properties."
// Ours, printed from the slots below, name: "Develop the strategy for where the business works in the years ahead"
// Ours, printed from the slots below, definition: "Develop the strategy for where the business works in the years ahead, so that the separate choices about where the business works in the years ahead pull the same way. The goal it serves is stated by the goal record and the strategic initiative record. What stands in the way is stated by the property strategy record. The approach chosen is stated by the build, buy or lease decision. What it chooses not to do is stated by the build, buy or lease decision. Why it should work is stated by the property strategy record and the property option record. Whether it works is seen from the property option record. It is settled, and changed, only by the decision rights record. Its other object is the vision of the places the business will work from in the long term, so that anyone who chooses for the places the business will work from in the long term can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the property strategy record. The date it is meant for is stated by the property strategy record. Why this end was chosen is stated by the goal record, the strategic initiative record and the team plan record. How it is seen to come closer is the lease record. It is settled, and changed, only by the decision rights record. It starts when a goal changes, a strategic initiative changes, the team plan changes or intake finds no position on space. It reads the goal, strategic initiative, team plan, budget, lease, fixed asset and requirement records. It is held to the decision rights, publication policy and venture phase records. The assets agent performs it. It writes the property strategy, property option and request records. It records the build, buy or lease decision."
export const e10_1_1: Element = {
  id: "10.1.1", level: 3, parent: E10_1,
  pcf_id: 10941,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: PropertyStrategy, words: "where the business works in the years ahead" }, {
    end: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    approach: proposed({ decision: BuildBuyOrLeaseDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: BuildBuyOrLeaseDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: PropertyStrategy }, { record: PropertyOption }], TEMPLATE_DRAFT),
    progress: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(VisionTemplate, { of: PropertyStrategy, words: "the places the business will work from in the long term" }, {
      end_state: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
      horizon: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
      grounds: proposed([{ record: Goal }, { record: StrategicInitiative }, { record: TeamPlan }], TEMPLATE_DRAFT),
      progress: proposed({ record: Lease }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyStrategy, type: "stored", place: "inside" },
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: BuildBuyOrLeaseDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Requirement, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: InitiativeChanged },
    { kind: "event", ref: TeamPlanChanged },
    { kind: "event", ref: SpacePositionMissingAtIntake },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_1_4,"kind":"control"},{"to":E10_1_3,"kind":"control"},{"to":E10_3_2,"kind":"control"},{"to":E10_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
