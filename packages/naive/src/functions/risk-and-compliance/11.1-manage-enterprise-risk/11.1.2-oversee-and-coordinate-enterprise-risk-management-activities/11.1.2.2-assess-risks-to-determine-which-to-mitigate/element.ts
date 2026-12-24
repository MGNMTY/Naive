import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2, E11_1_2_2 } from "../../../handles.ts";
import { ExpectedLoss, ExpectedLossComputation, RiskAndComplianceAgent, RiskToleranceDecision, RiskTreatmentDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16447, name: "Assess risks to determine which to mitigate"
// APQC PCF 8.0, element 16447, definition: "Identifying options/actions to enhance opportunities and reduce threats. Recognize the root reasons of the identified risks."
// Ours, printed from the slots below, name: "Make the decision about which risks to the business to reduce"
// Ours, printed from the slots below, definition: "Make the decision about which risks to the business to reduce, so that the choice about which risks to the business to reduce is made once, by the one who may make it, for reasons that can be read later. The question is stated by the risk record. What could be chosen is stated by the risk record. The options are judged by the risk tolerance decision and the policy record. What is known about each option is stated by expected loss, which activity 11.1.2.2 computes and the money summary record. Who may decide is stated by the decision rights record. What follows from it is stated by the risk treatment decision and the risk record. It starts when the risk policy is accepted, a quarter ends and the quarterly risk review is due, an incident names a new risk, an audit finding names a new risk or an exercise names a new risk. It reads the risk, policy and money summary records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record. It records the risk treatment decision. It computes expected loss."
export const e11_1_2_2: Element = {
  id: "11.1.2.2", level: 4, parent: E11_1_2,
  pcf_id: 16447,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: RiskTreatmentDecision, words: "which risks to the business to reduce" }, {
    question: proposed({ record: Risk }, TEMPLATE_DRAFT),
    options: proposed({ record: Risk }, TEMPLATE_DRAFT),
    criteria: proposed([{ decision: RiskToleranceDecision }, { record: Policy }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ExpectedLossComputation, from: E11_1_2_2 }, { record: MoneySummary }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: RiskTreatmentDecision }, { record: Risk }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Risk, type: "stored", place: "inside" },
    { record: ExpectedLoss, type: "computed", place: "inside", by: ExpectedLossComputation },
    { record: RiskTreatmentDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: RiskToleranceDecision, source: E11_1_2 },
    { ref: DecisionRights, source: E11_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance opportunities and reduce threats", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
