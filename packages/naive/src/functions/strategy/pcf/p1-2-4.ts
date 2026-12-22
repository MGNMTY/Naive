// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2 } from "./handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E9_6_1 } from "../../finance/pcf/handles.ts";
import { E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_6, E3_5_7, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_1, E4_3_2, E4_4_2 } from "../../supply-chain/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CrossFunctionalAlignmentComputation } from "../../metamodel/owed-computations.ts";
import { CrossFunctionalAlignment, LongTermStrategy } from "../../metamodel/owed-records.ts";
import { RealignRequest } from "../../metamodel/owed-requests.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { GoalChanged, InitiativeChanged } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 10040, name: "Coordinate and align cross-functional and process strategies"
// APQC PCF 8.0, element 10040, definition: "Aligning the approach and method of individual units, departments, systems, and operations within the organization, in accordance with the larger strategic course adopted. Employ the organization's strategic path to guide the functions, divisions, and operations. Calibrate the plan and method of each functional area, as well as the processes therein, to Select the long-term business strategy [10039]."
export const e1_2_4: Element = {
  id: "1.2.4", level: 3, parent: E1_2,
  pcf_id: 10040,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("coordinate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CrossFunctionalAlignment, type: "computed", place: "inside", by: CrossFunctionalAlignmentComputation },
    { record: RealignRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: InitiativeChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to guide the functions , divisions , and operations", DEFINITION_CUE, 0.75),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E4_4_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_3_1,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
