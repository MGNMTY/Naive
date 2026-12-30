import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_10 } from "../../../capabilities/handles.ts";
import { E9_6_1 } from "../../../finance/handles.ts";
import { E8_3_1 } from "../../../it/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RiskTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11, E11_1, E11_1_2, E11_1_2_2, E11_1_3_5, E11_3_6, E11_4_1, E11_4_5 } from "../../handles.ts";
import { ControlForATreatmentRequest, ExpectedLossComputation, RiskAndComplianceAgent, RiskRegisterDocumentDocument, RiskToleranceDecision, RiskTreatmentDecision, RisksDue, RisksDueComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InsuranceReview } from "../../../../records/types/insurance-review.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { RiskActivityReview } from "../../../../records/types/risk-activity-review.record.ts";

const FunctionProcessChanged = owed("function-process-changed", "trigger", "an event with no module yet", "a function's processes change");
const FunctionRecordChanged = owed("function-record-changed", "trigger", "an event with no module yet", "a function's records change");
const FunctionOwnerAskedForRiskReview = owed("function-owner-asked-for-risk-review", "trigger", "a request with no module yet", "a function's owner asks for its risks to be looked at");
const RiskReviewDue = owed("risk-review-due", "trigger", "a schedule with no module yet", "a risk's review date falls due");

// APQC PCF 8.0, element 17462, name: "Manage business unit and function risk"
// APQC PCF 8.0, element 17462, definition: "Analyzing the threats a business unit/function faces to prioritize the controls it implements.."
// Ours, printed from the slots below, name: "Manage each risk to the work of a single function"
// Ours, printed from the slots below, definition: "Manage each risk to the work of a single function, so that what could harm the work of a single function is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk treatment decision, the risk record and the control record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record and risks due, which activity 11.1.3.5 computes. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the policy, process, money summary and control records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk, insurance review, risk activity review, control and request records. It raises a control for a treatment request. It computes risks due. It compiles risk register document."
export const e11_1_3: Element = {
  id: "11.1.3", level: 3, parent: E11_1,
  pcf_id: 17462,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "the work of a single function" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed([{ decision: RiskTreatmentDecision }, { record: Risk }, { record: Control }], TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed([{ record: Risk }, { computed: RisksDueComputation, from: E11_1_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Risk, type: "stored", place: "inside" },
    { record: InsuranceReview, type: "stored", place: "inside" },
    { record: RiskActivityReview, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: RisksDue, type: "computed", place: "inside", by: RisksDueComputation },
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: ControlForATreatmentRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Process, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Control, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: RiskToleranceDecision, source: E11 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FunctionProcessChanged },
    { kind: "event", ref: FunctionRecordChanged },
    { kind: "request", ref: FunctionOwnerAskedForRiskReview },
    { kind: "schedule", ref: RiskReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to prioritize the controls it implements", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: proposed([{"to":E11_4_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E9_6_1,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
