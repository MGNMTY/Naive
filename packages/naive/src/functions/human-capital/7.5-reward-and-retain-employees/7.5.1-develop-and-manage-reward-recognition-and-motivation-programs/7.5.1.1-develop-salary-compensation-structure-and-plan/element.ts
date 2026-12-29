import { E7_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompensationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, PayComparison } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10498, name: "Develop salary/compensation structure and plan"
// APQC PCF 8.0, element 10498, definition: "Creating the framework for the provision of salary/compensation to employees. Break down the salary structure into different components such as fixed pay, variable pay, bonus, and allowances such medical allowance, and rent allowance, etc. Develop, adjust, and maintain a pay structure."
// Ours, printed from the slots below, name: "Set the compensation for each kind of job"
// Ours, printed from the slots below, definition: "Set the compensation for each kind of job, so that people are paid fairly and on time for each kind of job, in a way the business can afford. Who receives it is stated by the compensation plan record. What is given, and how much, is stated by the compensation plan record. What earns it is stated by the role record. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when the pay for a kind of job falls due. It is approved only by the decision rights record. It starts when the decision on total compensation and rewards is taken or a review of pay and rewards falls due. It reads the pay comparison, budget and ownership records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_1: Element = {
  id: "7.5.1.1", level: 4, parent: E7_5_1,
  pcf_id: 10498,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: Role, words: "each kind of job" }, {
    who: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    what: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    for: proposed({ record: Role }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when the pay for a kind of job falls due" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: CompensationPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayComparison, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Ownership, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
