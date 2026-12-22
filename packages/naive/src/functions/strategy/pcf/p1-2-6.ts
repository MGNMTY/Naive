// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1, E1_2, E1_2_6 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ObjectivePerformanceComputation } from "../../metamodel/owed-computations.ts";
import { ExitCriteriaOfThePhaseControl, VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { LongTermStrategy, ObjectivePerformance, ProductMarketFit, VentureGoal } from "../../metamodel/owed-records.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { LongTermStrategyAccepted, MissionAccepted, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 10042, name: "Develop and set organizational objectives"
// APQC PCF 8.0, element 10042, definition: "Developing overall goals for the organization that helps in accomplishing its mission. Formulate organization-wide targets in the near to middle term, which will accumulate and propel the organization to realize its long-term objectives, as outlined in Develop an overall mission statement [10037]. Enlist business unit heads or equivalent personnel, in close collaboration with senior management executives."
export const e1_2_6: Element = {
  id: "1.2.6", level: 3, parent: E1_2,
  pcf_id: 10042,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19953, name: "Identify organizational objectives"
// APQC PCF 8.0, element 19953, definition: "Creating and developing strategic objectives that establishes a process to outline expected outcomes and guide employees' efforts."
export const e1_2_6_1: Element = {
  id: "1.2.6.1", level: 4, parent: E1_2_6,
  pcf_id: 19953,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Goal, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: VentureGoal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ExitCriteriaOfThePhaseControl, source: E1_2_6 },
    { ref: VenturePhaseControl, source: E1_2_6 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to outline expected outcomes and guide employees ' efforts", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19954, name: "Establish baseline metrics"
// APQC PCF 8.0, element 19954, definition: "Establishing baselines that provide standards for assessing performance. Create metrics and KPI's for various functions/processes/activities based on organizational goals."
export const e1_2_6_2: Element = {
  id: "1.2.6.2", level: 4, parent: E1_2_6,
  pcf_id: 19954,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Goal, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19955, name: "Monitor performance against objective"
// APQC PCF 8.0, element 19955, definition: "Defining methodology and frequency of assessment for measuring and monitoring performance of various functions/processes/activities against standard set goals."
export const e1_2_6_3: Element = {
  id: "1.2.6.3", level: 4, parent: E1_2_6,
  pcf_id: 19955,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ObjectivePerformance, type: "computed", place: "inside", by: ObjectivePerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
