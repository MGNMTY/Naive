// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E11_4 } from "./handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ContinuityCoverageComputation } from "../../metamodel/owed-computations.ts";
import { ContinuityCoverage } from "../../metamodel/owed-records.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { ContinuityPlanReviewDue, DependencyChanged, ExerciseRecorded } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 11224, name: "Maintain continuous business operations"
// APQC PCF 8.0, element 11224, definition: "Evaluating business operations. Determine which activities generate revenues, perform best, and provide good returns."
export const e11_4_4: Element = {
  id: "11.4.4", level: 3, parent: E11_4,
  pcf_id: 11224,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.61), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ContinuityPlan, type: "stored", place: "inside" },
    { record: ContinuityCoverage, type: "computed", place: "inside", by: ContinuityCoverageComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Exercise, place: "inside" },
    { record: Connection, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ContinuityPlanReviewDue },
    { kind: "event", ref: ExerciseRecorded },
    { kind: "event", ref: DependencyChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_3_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
