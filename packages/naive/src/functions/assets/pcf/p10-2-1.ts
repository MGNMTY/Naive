// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_2, E10_2_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CapitalProgramVarianceComputation } from "../../metamodel/owed-computations.ts";
import { CapitalProjectDecision, FinancingDecision } from "../../metamodel/owed-decisions.ts";
import { CapitalPlan, CapitalProgramVariance } from "../../metamodel/owed-records.ts";
import { SecureFinancingRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent, Founder } from "../../metamodel/owed-roles.ts";
import { AssetReplacementRequested, GoalChanged, MonthlyReviewDue, PeriodEnded, TeamPlanChanged } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 19209, name: "Manage capital program for assets"
// APQC PCF 8.0, element 19209, definition: "Producing and maintaining a planning schedule and a financial plan to purchase or manufacture assets. Determine the investment plan, monitor capital, and secure the necessary financing in order to realize completion of the program."
export const e10_2_1: Element = {
  id: "10.2.1", level: 3, parent: E10_2,
  pcf_id: 19209,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CapitalPlan, type: "stored", place: "inside" },
    { record: CapitalProgramVariance, type: "computed", place: "inside", by: CapitalProgramVarianceComputation },
    { record: FinancingDecision, type: "stored", place: "inside" },
    { record: SecureFinancingRequest, type: "stored", place: "inside" },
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
  conditions: hole("not derived yet"),
  purpose: proposed("realize completion of the program", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19210, name: "Define capital investment plan"
// APQC PCF 8.0, element 19210, definition: "Establishing what funds will be invested in the construction of assets for the advancement of established business objectives."
export const e10_2_1_1: Element = {
  id: "10.2.1.1", level: 4, parent: E10_2_1,
  pcf_id: 19210,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CapitalPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19211, name: "Monitor capital program"
// APQC PCF 8.0, element 19211, definition: "Monitoring plans on capital projects. Capital projects can be purchasing buildings, lands, etc."
export const e10_2_1_2: Element = {
  id: "10.2.1.2", level: 4, parent: E10_2_1,
  pcf_id: 19211,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CapitalProgramVariance, type: "computed", place: "inside", by: CapitalProgramVarianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: MonthlyReviewDue }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19212, name: "Secure construction financing"
// APQC PCF 8.0, element 19212, definition: "Acquiring the loans needed to construct necessary assets."
export const e10_2_1_3: Element = {
  id: "10.2.1.3", level: 4, parent: E10_2_1,
  pcf_id: 19212,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("secure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CapitalPlan, type: "stored", place: "inside" },
    { record: FinancingDecision, type: "stored", place: "inside" },
    { record: SecureFinancingRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_2_1 },
    { ref: CapitalProjectDecision, source: E10_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
