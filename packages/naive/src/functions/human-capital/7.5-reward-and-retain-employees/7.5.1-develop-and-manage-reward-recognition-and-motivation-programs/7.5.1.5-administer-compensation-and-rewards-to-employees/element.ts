import { E7_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompensationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";
import { EmploymentContract } from "../../../../../records/types/employment-contract.record.ts";

// APQC PCF 8.0, element 10502, name: "Administer compensation and rewards to employees"
// APQC PCF 8.0, element 10502, definition: "Managing the provision of compensations and rewards to the employees while maintaining consistency with the compensation and benefits plan. Follow the compensation and benefits plan rigorously in order to avoid any discrepancies."
// Ours, printed from the slots below, name: "Settle the compensation for each person's job"
// Ours, printed from the slots below, definition: "Settle the compensation for each person's job, so that people are paid fairly and on time for each person's job, in a way the business can afford. Who receives it is stated by the employment contract record. What is given, and how much, is stated by the employment contract record. What earns it is stated by the employment contract record. The rule that sets it is stated by the compensation plan record. When it is given is stated by the employment contract record. It is approved only by the decision rights record. It starts when the compensation plan record is written. It reads the compensation plan, people and employment contract records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the employment contract record."
export const e7_5_1_5: Element = {
  id: "7.5.1.5", level: 4, parent: E7_5_1,
  pcf_id: 10502,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: EmploymentContract, words: "each person's job" }, {
    who: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    what: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    for: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: EmploymentContract, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: EmploymentContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_5_1 },
    { ref: Delegation, source: E7_5_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
