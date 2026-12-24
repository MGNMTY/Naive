import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_4 } from "../../handles.ts";
import { ContinuityExerciseDue, ContinuityPlanChanged, RecoveryLimitsDecision, RiskAndComplianceAgent } from "../../../shared/owed.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Exercise } from "../../../../records/types/exercise.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11223, name: "Test continuous business operations"
// APQC PCF 8.0, element 11223, definition: "Assessing ongoing activities within the organization that are not intended to stop except for in an emergency."
// Ours, printed from the slots below, name: "Run the assessment of each plan for recovering from a disruption"
// Ours, printed from the slots below, definition: "Run the assessment of each plan for recovering from a disruption, so that whether each plan for recovering from a disruption is good enough is known from evidence, and something is done about it. What is looked at is stated by the continuity plan record. It is held against the recovery limits decision and the continuity plan record. The evidence is stated by the exercise record. What was found is stated by the exercise record. Who judges is stated by nothing, because the exercise record compares the times with the limits and names nobody who judges. What is done about it is stated by the exercise record and the risk record. It starts when a continuity exercise falls due or a continuity plan changes. It reads the continuity plan and connection records. It is held to the decision rights record. The risk and compliance agent performs it. It writes the exercise record."
export const e11_4_3: Element = {
  id: "11.4.3", level: 3, parent: E11_4,
  pcf_id: 11223,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.48), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Exercise, words: "each plan for recovering from a disruption" }, {
    of: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    against: proposed([{ decision: RecoveryLimitsDecision }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Exercise }, TEMPLATE_DRAFT),
    found: proposed({ record: Exercise }, TEMPLATE_DRAFT),
    by: proposed({ none: "the exercise record compares the times with the limits and names nobody who judges" }, TEMPLATE_DRAFT),
    next: proposed([{ record: Exercise }, { record: Risk }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exercise, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ContinuityExerciseDue },
    { kind: "event", ref: ContinuityPlanChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
