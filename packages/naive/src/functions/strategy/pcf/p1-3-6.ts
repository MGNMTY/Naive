// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_3, E1_2_7, E1_3, E1_3_7, E1_4_2 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ExecutionReviewComputation } from "../../metamodel/owed-computations.ts";
import { KeepChangeOrStopDecision } from "../../metamodel/owed-decisions.ts";
import { ExecutionReview, InitiativePerformance } from "../../metamodel/owed-records.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { InitiativeReviewDue, MeasureCrossedLine } from "../../metamodel/owed-triggers.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 21422, name: "Review execution of strategic initiatives"
// APQC PCF 8.0, element 21422, definition: "Periodic review of initiatives based performance, conditions, and marketplace response."
export const e1_3_6: Element = {
  id: "1.3.6", level: 3, parent: E1_3,
  pcf_id: 21422,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ExecutionReview, type: "computed", place: "inside", by: ExecutionReviewComputation },
    { record: KeepChangeOrStopDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: InitiativePerformance, place: "inside" },
    { record: Bet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: InitiativeReviewDue },
    { kind: "event", ref: MeasureCrossedLine },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
