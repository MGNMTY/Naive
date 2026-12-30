import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_11, E10_4_8 } from "../../../assets/handles.ts";
import { E9_2_1, E9_7_4, E9_7_5, E9_7_6 } from "../../../finance/handles.ts";
import { E8_6_1, E8_7_6 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { Governance, PolicyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_1, E2_1_2, E2_1_4, E2_3_1 } from "../../../products/handles.ts";
import { E11_1, E11_1_2_5, E11_1_2_8 } from "../../handles.ts";
import { E5_4_2 } from "../../../service-delivery/handles.ts";
import { AdoptRiskPolicyRequest, BoardAgendaRequest, GoalChanged, IntakeFinished, PolicyChangeDecision, RiskAndComplianceAgent, RiskProcessConformanceComputation, RiskRegisterDocumentDocument, RiskToleranceDecision, RiskToolRequest, RiskTreatmentDecision, RisksDueComputation, VenturePhaseControl } from "../../../shared/owed.ts";
import { E1_3_2, E1_3_5 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const RiskPolicyReviewDue = owed("risk-policy-review-due", "trigger", "a schedule with no module yet", "the risk policy's review date arrives");

// APQC PCF 8.0, element 16439, name: "Establish the enterprise risk framework and policies"
// APQC PCF 8.0, element 16439, definition: "Creating an agenda for the rules and regulations of enterprise risk that deal with hazardous, financial, operational, and strategic risks. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Establish the governance of risk across the business"
// Ours, printed from the slots below, definition: "Establish the governance of risk across the business, so that decisions about risk across the business are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the risk tolerance decision and the risk treatment decision. Who holds each decision is stated by the decision rights record. Each decision is held to the policy record. Whether the rules are kept is seen from risk process conformance, which activity 11.1.2.8 computes and risks due, which activity 11.1.2.5 computes. A broken rule is answered by the corrective action record. The governance itself changes only by the policy change decision. Its other object is the policy on risk, so that every case of risk is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record and the risk tolerance decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from risk process conformance, which activity 11.1.2.8 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, the risk policy's review date arrives or a goal changes. It reads the goal, money summary, risk and decision rights records. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the policy and request records. It records the risk tolerance decision. It raises a board agenda request, a risk tool request and a request to adopt risk policy. It compiles risk register document."
export const e11_1_1: Element = {
  id: "11.1.1", level: 3, parent: E11_1,
  pcf_id: 16439,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Risk, words: "risk across the business" }, {
    decisions: proposed([{ decision: RiskToleranceDecision }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    watching: proposed([{ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, { computed: RisksDueComputation, from: E11_1_2_5 }], TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ decision: PolicyChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PolicyTemplate, { of: Policy, words: "risk" }, {
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
      limits: proposed([{ record: Policy }, { decision: RiskToleranceDecision }], TEMPLATE_DRAFT),
      exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
      breach: proposed({ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      review: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: RiskToleranceDecision, type: "stored", place: "inside" },
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: BoardAgendaRequest, type: "stored", place: "inside" },
    { record: RiskToolRequest, type: "stored", place: "inside" },
    { record: AdoptRiskPolicyRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Risk, place: "inside" },
    { record: DecisionRights, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "schedule", ref: RiskPolicyReviewDue },
    { kind: "event", ref: GoalChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E2_1_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_6_1,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_7_4,"kind":"control"},{"to":E9_7_5,"kind":"control"},{"to":E9_7_6,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E1_3_2,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E2_1_1,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E2_3_1,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};
