import { E7_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetVarianceComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";

// APQC PCF 8.0, element 10487, name: "Define employee development guidelines"
// APQC PCF 8.0, element 10487, definition: "Outlining the guidelines for development of employees. Design development policies and procedures to identify areas of growth for employees, either in their current position or in preparation for future roles. Include topics related to knowledge and skill development."
// Ours, printed from the slots below, name: "Set the policy on paying for people's learning"
// Ours, printed from the slots below, definition: "Set the policy on paying for people's learning, so that every case of paying for people's learning is decided the same way, without asking each time. The rules are stated by the training plan record. Whom and what they bind is stated by the training plan record. The figures it fixes are stated by the training plan record and the budget record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from budget variance, which activity 9.1.2.5 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the training plan record. It starts when a review names a development need or the team plan names a successor. It reads the budget record. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_1: Element = {
  id: "7.3.3.1", level: 4, parent: E7_3_3,
  pcf_id: 10487,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: TrainingPlan, words: "paying for people's learning" }, {
    rules: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    binds: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    limits: proposed([{ record: TrainingPlan }, { record: Budget }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: BudgetVarianceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Budget, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
