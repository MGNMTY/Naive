import { E7_5_3_1, E7_7_6 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HoursWorkedComputation, HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { PolicyException } from "../../../../../../records/types/policy-exception.record.ts";
import { CompensationPlan } from "../../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 21440, name: "Manage flexible working"
// APQC PCF 8.0, element 21440, definition: "Creation and execution of a plan that might allow for work from home days, or alternate hours."
// Ours, printed from the slots below, name: "Manage the policy on working from home or at other hours"
// Ours, printed from the slots below, definition: "Manage the policy on working from home or at other hours, so that every case of working from home or at other hours is decided the same way, without asking each time. The rules are stated by the compensation plan record. Whom and what they bind is stated by the compensation plan record. The figures it fixes are stated by the compensation plan record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from hours worked, which process 7.7.6 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no record says when the rules on flexible work are read again. It starts when the decision on total compensation and rewards names a program or retention indicators cross a line. It reads the compensation plan and people records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_3_1_1: Element = {
  id: "7.5.3.1.1", level: 5, parent: E7_5_3_1,
  pcf_id: 21440,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.61), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: CompensationPlan, words: "working from home or at other hours" }, {
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    binds: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: HoursWorkedComputation, from: E7_7_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the rules on flexible work are read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
