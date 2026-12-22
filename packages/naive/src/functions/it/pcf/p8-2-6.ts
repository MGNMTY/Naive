// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_2, E8_2_6 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ItPortfolioValueComputation } from "../../metamodel/owed-computations.ts";
import { PortfolioAdjustmentDecision } from "../../metamodel/owed-decisions.ts";
import { ItPortfolioValue, ItSpend } from "../../metamodel/owed-records.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { PeriodEnded, ProjectClosed } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Service } from "../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20693, name: "Manage IT value portfolio"
// APQC PCF 8.0, element 20693, definition: "Creating and establishing the value portfolio. Defining, analyzing, and examining the value of projects, investments, and activities of the IT function."
export const e8_2_6: Element = {
  id: "8.2.6", level: 3, parent: E8_2,
  pcf_id: 20693,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation },
    { record: PortfolioAdjustmentDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: ItSpend, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: ProjectClosed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 20694, name: "Assess performance against IT service and project value criteria"
// APQC PCF 8.0, element 20694, definition: "Process of evaluating performance to collect and analyze IT services and projects. Ensure expected IT service and project value based on established criteria."
export const e8_2_6_1: Element = {
  id: "8.2.6.1", level: 4, parent: E8_2_6,
  pcf_id: 20694,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20695, name: "Quantify value of IT service and project portfolio investments"
// APQC PCF 8.0, element 20695, definition: "Evaluate the value of the investments, projects, and activities of IT function by assigning it a quantifiable value with a profitable return to business operations."
export const e8_2_6_2: Element = {
  id: "8.2.6.2", level: 4, parent: E8_2_6,
  pcf_id: 20695,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("quantify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItSpend, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20696, name: "Communicate business technology value contribution"
// APQC PCF 8.0, element 20696, definition: "Conveying the value addition through adopting technology targeting towards integrated profitable business operations."
export const e8_2_6_3: Element = {
  id: "8.2.6.3", level: 4, parent: E8_2_6,
  pcf_id: 20696,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPortfolioValue, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("adopting technology targeting towards integrated profitable business operations", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20697, name: "Determine and implement IT portfolio adjustments"
// APQC PCF 8.0, element 20697, definition: "Determining and implementing IT investments, projects, and activities based on trending technological advancements in the existing environment in order to achieve overall business objectives."
export const e8_2_6_4: Element = {
  id: "8.2.6.4", level: 4, parent: E8_2_6,
  pcf_id: 20697,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PortfolioAdjustmentDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPortfolioValue, place: "inside" },
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve overall business objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
