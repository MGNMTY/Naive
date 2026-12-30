import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RiskTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11, E11_1, E11_1_2_2, E11_1_2_4, E11_1_2_5 } from "../../handles.ts";
import { ExpectedLoss, ExpectedLossComputation, ObjectiveRequest, ReviewFunctionRisksRequest, RiskAndComplianceAgent, RiskPolicyAccepted, RiskProcessConformance, RiskProcessConformanceComputation, RiskRegisterDocumentDocument, RiskToleranceDecision, RiskTreatmentDecision, RiskTreatmentStatus, RiskTreatmentStatusComputation, RisksDue, RisksDueComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Exercise } from "../../../../records/types/exercise.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const QuarterlyRiskReviewDue = owed("quarterly-risk-review-due", "trigger", "a schedule with no module yet", "a quarter ends and the quarterly risk review is due");
const IncidentNamedNewRisk = owed("incident-named-new-risk", "trigger", "an event with no module yet", "an incident names a new risk");
const AuditFindingNamedNewRisk = owed("audit-finding-named-new-risk", "trigger", "an event with no module yet", "an audit finding names a new risk");
const ExerciseNamedNewRisk = owed("exercise-named-new-risk", "trigger", "an event with no module yet", "an exercise names a new risk");

// APQC PCF 8.0, element 16445, name: "Oversee and coordinate enterprise risk management activities"
// APQC PCF 8.0, element 16445, definition: "Coordinating to plan, organize, lead, and control the activities of an organization in order to minimize the special effects of risk on capital and earnings."
// Ours, printed from the slots below, name: "Oversee each risk to the business as a whole"
// Ours, printed from the slots below, definition: "Oversee each risk to the business as a whole, so that what could harm the business as a whole is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk treatment decision and risk treatment status, which activity 11.1.2.4 computes. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record and risks due, which activity 11.1.2.5 computes. It starts when the risk policy is accepted, a quarter ends and the quarterly risk review is due, an incident names a new risk, an audit finding names a new risk or an exercise names a new risk. It reads the policy, goal, constraints, money summary, incident, audit finding, exercise and control records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk, audit finding and request records. It records the risk treatment decision. It raises a request to review function risks and an objective request. It computes expected loss, risk treatment status, risks due and risk process conformance. It compiles risk register document."
export const e11_1_2: Element = {
  id: "11.1.2", level: 3, parent: E11_1,
  pcf_id: 16445,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("oversee", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "the business as a whole" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed([{ decision: RiskTreatmentDecision }, { computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed([{ record: Risk }, { computed: RisksDueComputation, from: E11_1_2_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Risk, type: "stored", place: "inside" },
    { record: ExpectedLoss, type: "computed", place: "inside", by: ExpectedLossComputation },
    { record: RiskTreatmentDecision, type: "stored", place: "inside" },
    { record: RiskTreatmentStatus, type: "computed", place: "inside", by: RiskTreatmentStatusComputation },
    { record: RisksDue, type: "computed", place: "inside", by: RisksDueComputation },
    { record: RiskProcessConformance, type: "computed", place: "inside", by: RiskProcessConformanceComputation },
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: ReviewFunctionRisksRequest, type: "stored", place: "inside" },
    { record: ObjectiveRequest, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Incident, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Exercise, place: "inside" },
    { record: Control, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: RiskToleranceDecision, source: E11 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RiskPolicyAccepted },
    { kind: "schedule", ref: QuarterlyRiskReviewDue },
    { kind: "event", ref: IncidentNamedNewRisk },
    { kind: "event", ref: AuditFindingNamedNewRisk },
    { kind: "event", ref: ExerciseNamedNewRisk },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
