import { E7_1_2, E7_1_2_11 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EmployeeCase, HumanCapitalAgent, PolicyPracticeGaps, PolicyPracticeGapsComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10430, name: "Administer HR policies"
// APQC PCF 8.0, element 10430, definition: "Ensuring rules and regulations are followed and are flexible enough to accommodate indispensable deviations."
// Ours, printed from the slots below, name: "Carry out the assessment of day-to-day practice under the HR policies"
// Ours, printed from the slots below, definition: "Carry out the assessment of day-to-day practice under the HR policies, so that whether day-to-day practice under the HR policies is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record. It is held against the policy record. The evidence is stated by the people record and the employee case record. What was found is stated by policy practice gaps, which activity 7.1.2.11 computes. Who judges is stated by the decision rights record. What is done about it is stated by the policy exception record. It starts when the policy record is written. It reads the policy and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It computes policy practice gaps."
export const e7_1_2_11: Element = {
  id: "7.1.2.11", level: 4, parent: E7_1_2,
  pcf_id: 10430,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Policy, words: "day-to-day practice under the HR policies" }, {
    of: proposed({ record: People }, TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: EmployeeCase }], TEMPLATE_DRAFT),
    found: proposed({ computed: PolicyPracticeGapsComputation, from: E7_1_2_11 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PolicyPracticeGaps, type: "computed", place: "inside", by: PolicyPracticeGapsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to accommodate indispensable deviations", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
