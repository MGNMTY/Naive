import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_2, E10_2_1_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetsAgent, CapitalPlan, CapitalProgramVariance, CapitalProgramVarianceComputation, CapitalProjectDecision, FinancingDecision, GoalChanged, PeriodEnded, SecureFinancingRequest, TeamPlanChanged } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

const AssetReplacementRequested = owed("asset-replacement-requested", "trigger", "a request with no module yet", "a replacement request arrives from Maintain assets or Manage asset end-of-life");

// APQC PCF 8.0, element 19209, name: "Manage capital program for assets"
// APQC PCF 8.0, element 19209, definition: "Producing and maintaining a planning schedule and a financial plan to purchase or manufacture assets. Determine the investment plan, monitor capital, and secure the necessary financing in order to realize completion of the program."
// Ours, printed from the slots below, name: "Manage the program for large purchases and builds"
// Ours, printed from the slots below, definition: "Manage the program for large purchases and builds, so that the separate work on large purchases and builds adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the capital plan record. Who takes part is stated by nothing, because the capital plan lists what is bought and built, and not who takes part. The rules it runs by are stated by the decision rights record and the capital project decision. The money it may use is stated by the budget record and the capital plan record. Whether the benefit comes is seen from capital program variance, which activity 10.2.1.2 computes. It is changed or ended only by the decision rights record. It starts when a goal changes, the team plan changes, a replacement request arrives from Maintain assets or Manage asset end-of-life or a period ends. It reads the goal, team plan, budget, spend register, fixed asset and maintenance plan records. It is held to the decision rights and capital project records. The assets agent performs it. It writes the capital plan, ranking, maintenance plan, decision record and request records. It records the financing decision. It raises a request to secure financing. It computes capital program variance."
export const e10_2_1: Element = {
  id: "10.2.1", level: 3, parent: E10_2,
  pcf_id: 19209,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: CapitalPlan, words: "large purchases and builds" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    members: proposed({ none: "the capital plan lists what is bought and built, and not who takes part" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: DecisionRights }, { decision: CapitalProjectDecision }], TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: CapitalPlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: CapitalProgramVarianceComputation, from: E10_2_1_2 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CapitalPlan, type: "stored", place: "inside" },
    { record: CapitalProgramVariance, type: "computed", place: "inside", by: CapitalProgramVarianceComputation },
    { record: FinancingDecision, type: "stored", place: "inside" },
    { record: SecureFinancingRequest, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
    { record: MaintenancePlan, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: CapitalProjectDecision, source: E10 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: TeamPlanChanged },
    { kind: "request", ref: AssetReplacementRequested },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("realize completion of the program", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
