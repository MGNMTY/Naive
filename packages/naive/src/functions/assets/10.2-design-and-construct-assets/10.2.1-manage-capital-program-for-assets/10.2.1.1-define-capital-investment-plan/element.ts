import { E10_2_1, E10_2_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, CapitalPlan, CapitalProgramVarianceComputation, CapitalProjectDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 19210, name: "Define capital investment plan"
// APQC PCF 8.0, element 19210, definition: "Establishing what funds will be invested in the construction of assets for the advancement of established business objectives."
// Ours, printed from the slots below, name: "Write the plan for the large purchases and builds of the coming year"
// Ours, printed from the slots below, definition: "Write the plan for the large purchases and builds of the coming year, so that those who work on the large purchases and builds of the coming year reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the capital plan record. Who does each part is stated by nothing, because the capital plan says what is needed and by which month, and not who gets it. By when each part is done is stated by the capital plan record. The money and hours it may use are stated by the capital plan record and the budget record. What it takes for granted is stated by the budget record. Whether it is on course is seen from capital program variance, which activity 10.2.1.2 computes. It is approved only by the decision rights record. It starts when a goal changes, the team plan changes, a replacement request arrives from Maintain assets or Manage asset end-of-life or a period ends. It reads the goal, team plan, budget, fixed asset and maintenance plan records. It is held to the decision rights and capital project records. The assets agent performs it. It writes the capital plan, ranking and maintenance plan records."
export const e10_2_1_1: Element = {
  id: "10.2.1.1", level: 4, parent: E10_2_1,
  pcf_id: 19210,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: CapitalPlan, words: "the large purchases and builds of the coming year" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    who: proposed({ none: "the capital plan says what is needed and by which month, and not who gets it" }, TEMPLATE_DRAFT),
    dates: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: CapitalPlan }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: CapitalProgramVarianceComputation, from: E10_2_1_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CapitalPlan, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
    { record: MaintenancePlan, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_2_1 },
    { ref: CapitalProjectDecision, source: E10_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
