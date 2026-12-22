// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_1, E10_1_2, E10_2_1, E10_2_2 } from "./handles.ts";
import { E13_2_3, E13_8_2 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2, E9_4_1 } from "../../finance/pcf/handles.ts";
import { E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PropertySelectionDecision } from "../../metamodel/owed-decisions.ts";
import { PropertyStrategy } from "../../metamodel/owed-records.ts";
import { PlanConstructionRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent, Founder } from "../../metamodel/owed-roles.ts";
import { BuildBuyOrLeaseDecisionChoseSpace, TeamOutgrewSpace } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../records/types/property-option.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10943, name: "Plan facility"
// APQC PCF 8.0, element 10943, definition: "Recognizing the needs of facility users in order to construct a project proposal that meets those needs."
export const e10_1_2: Element = {
  id: "10.1.2", level: 3, parent: E10_1,
  pcf_id: 10943,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: PropertyStrategy, type: "stored", place: "inside" },
    { record: Lease, type: "stored", place: "inside" },
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: PropertySelectionDecision, type: "stored", place: "inside" },
    { record: PlanConstructionRequest, type: "stored", place: "inside" },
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_4_1,"kind":"input"},{"to":E10_2_1,"kind":"input"},{"to":E13_2_3,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E10_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10958, name: "Design facility"
// APQC PCF 8.0, element 10958, definition: "Preparing and analyzing different designs for a facility in order to finalize which design will be the most suitable option."
export const e10_1_2_1: Element = {
  id: "10.1.2.1", level: 4, parent: E10_1_2,
  pcf_id: 10958,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PropertyStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("finalize which design will be the most suitable option", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10959, name: "Analyze budget"
// APQC PCF 8.0, element 10959, definition: "Evaluating the feasibility of budgets prepared for the construction of facilities."
export const e10_1_2_2: Element = {
  id: "10.1.2.2", level: 4, parent: E10_1_2,
  pcf_id: 10959,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PropertyOption, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyOption, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10960, name: "Select property"
// APQC PCF 8.0, element 10960, definition: "Assessing and choosing the appropriate property. Analyze the property requirements. Review the available property options. Finalize the most suitable option."
export const e10_1_2_3: Element = {
  id: "10.1.2.3", level: 4, parent: E10_1_2,
  pcf_id: 10960,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: PropertySelectionDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyOption, place: "inside" },
    { record: PropertyStrategy, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10961, name: "Negotiate terms for facility"
// APQC PCF 8.0, element 10961, definition: "Discussing the terms and conditions of facilities to be occupied according to the business requirements and availability of budgets."
export const e10_1_2_4: Element = {
  id: "10.1.2.4", level: 4, parent: E10_1_2,
  pcf_id: 10961,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.41), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Lease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertySelectionDecision, place: "inside" },
    { record: PropertyOption, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10962, name: "Manage construction or modification to building"
// APQC PCF 8.0, element 10962, definition: "Constructing the buildings. Manage renovations according to requirements and demands."
export const e10_1_2_5: Element = {
  id: "10.1.2.5", level: 4, parent: E10_1_2,
  pcf_id: 10962,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: PlanConstructionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
