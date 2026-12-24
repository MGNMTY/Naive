import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2, E11_1_2_2 } from "../../../handles.ts";
import { ExpectedLossComputation, RiskAndComplianceAgent, RiskTreatmentDecision } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { Exercise } from "../../../../../records/types/exercise.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16446, name: "Identify enterprise level risks"
// APQC PCF 8.0, element 16446, definition: "Determining risks that could thwart objectives, including crises that may impact customer service such as data breaches or significant product issues. Document and communicate the concern."
// Ours, printed from the slots below, name: "Identify each risk to a goal of the whole business"
// Ours, printed from the slots below, definition: "Identify each risk to a goal of the whole business, so that what could harm a goal of the whole business is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record, the incident record, the audit finding record and the exercise record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk treatment decision. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the risk policy is accepted, a quarter ends and the quarterly risk review is due, an incident names a new risk, an audit finding names a new risk or an exercise names a new risk. It reads the goal, constraints, incident, audit finding and exercise records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_2_1: Element = {
  id: "11.1.2.1", level: 4, parent: E11_1_2,
  pcf_id: 16446,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.53), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "a goal of the whole business" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: Incident }, { record: AuditFinding }, { record: Exercise }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed({ decision: RiskTreatmentDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Incident, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Exercise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
