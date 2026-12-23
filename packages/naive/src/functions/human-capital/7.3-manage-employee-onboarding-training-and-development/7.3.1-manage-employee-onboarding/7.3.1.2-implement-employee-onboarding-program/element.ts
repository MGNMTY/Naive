import { E7_3_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, ProvisionAccessRequest } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 17050, name: "Implement employee onboarding program"
// APQC PCF 8.0, element 17050, definition: "Bringing the employee on-boarding program into effect. Implement Develop employee onboarding program [10474]. Conduct training sessions and employee engagement programs."
// Ours, printed from the slots below, name: "Give the training in a new job here"
// Ours, printed from the slots below, definition: "Give the training in a new job here, so that people can do what a new job here asks of them, and not only recall it. What people cannot do yet is stated by the training plan record. Who is trained is stated by the people record. What they learn is stated by the training plan record and the policy record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the training plan record is written. It reads the training plan, people and connection records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the people and training record records. It raises a request to provision access."
export const e7_3_1_2: Element = {
  id: "7.3.1.2", level: 4, parent: E7_3_1,
  pcf_id: 17050,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.59), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Role, words: "a new job here" }, {
    gap: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    content: proposed([{ record: TrainingPlan }, { record: Policy }], TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: ProvisionAccessRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Delegation, source: E7_3_1 },
    { ref: DecisionRights, source: E7_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
