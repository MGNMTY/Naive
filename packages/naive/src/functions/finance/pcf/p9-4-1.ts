// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_4, E9_4_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CapitalJustificationComputation } from "../../metamodel/owed-computations.ts";
import { CapitalInvestmentPolicyControl } from "../../metamodel/owed-controls.ts";
import { CapitalProjectDecision } from "../../metamodel/owed-decisions.ts";
import { CapitalJustification } from "../../metamodel/owed-records.ts";
import { OpenProjectRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { AssetPurchaseProposed, ProjectProposed } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 10751, name: "Perform capital planning and project approval"
// APQC PCF 8.0, element 10751, definition: "Preparing a project finance report to solicit approvals in capital projects. Prepare budgets for projects that require heavy investments. Report on project finances to solicit approvals from management."
export const e9_4_1: Element = {
  id: "9.4.1", level: 3, parent: E9_4,
  pcf_id: 10751,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CapitalProjectDecision, type: "stored", place: "inside" },
    { record: Budget, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: CapitalJustification, type: "computed", place: "inside", by: CapitalJustificationComputation },
    { record: OpenProjectRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: CapitalInvestmentPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProjectProposed },
    { kind: "event", ref: AssetPurchaseProposed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to solicit approvals in capital projects", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10844, name: "Develop capital investment policies and procedures"
// APQC PCF 8.0, element 10844, definition: "Creating procedures and policies to follow for investing in capital projects. Create rules and regulations regarding large investment plans, which require in- depth forecasting for expenditure and revenue."
export const e9_4_1_1: Element = {
  id: "9.4.1.1", level: 4, parent: E9_4_1,
  pcf_id: 10844,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10845, name: "Develop and approve capital expenditure plans and budgets"
// APQC PCF 8.0, element 10845, definition: "Creating budgets and soliciting approvals for capital projects. Prepare budgets for projects that require heavy investments. Secure approvals from management."
export const e9_4_1_2: Element = {
  id: "9.4.1.2", level: 4, parent: E9_4_1,
  pcf_id: 10845,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Budget, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalProjectDecision, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CapitalInvestmentPolicyControl, source: E9_4_1 },
    { ref: DecisionRights, source: E9_4_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10846, name: "Review and approve capital projects and fixed-asset acquisitions"
// APQC PCF 8.0, element 10846, definition: "Evaluating and supporting capital investments in projects and fixed assets. Confirm details of capital projects. Secure approvals from managements for large investments."
export const e9_4_1_3: Element = {
  id: "9.4.1.3", level: 4, parent: E9_4_1,
  pcf_id: 10846,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CapitalProjectDecision, type: "stored", place: "inside" },
    { record: OpenProjectRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalJustification, place: "inside" },
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CapitalInvestmentPolicyControl, source: E9_4_1 },
    { ref: DecisionRights, source: E9_4_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10847, name: "Conduct financial justification for project approval"
// APQC PCF 8.0, element 10847, definition: "Reviewing all project business cases in order to substantiate projected financial gains. Validate any project's business case. Juxtapose the benefits derived from moving a project forward against the associated costs."
export const e9_4_1_4: Element = {
  id: "9.4.1.4", level: 4, parent: E9_4_1,
  pcf_id: 10847,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("justificate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CapitalJustification, type: "computed", place: "inside", by: CapitalJustificationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CapitalInvestmentPolicyControl, source: E9_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("substantiate projected financial gains", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: hole("not derived yet"),
};
