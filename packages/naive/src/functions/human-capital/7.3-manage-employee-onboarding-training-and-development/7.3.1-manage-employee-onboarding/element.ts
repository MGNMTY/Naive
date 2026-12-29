import { BUSINESS } from "../../../../core/element-id.ts";
import { E7_3, E7_3_1_3 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { HireSigned, HumanCapitalAgent, OnboardingProgress, OnboardingProgressComputation, ProvisionAccessRequest } from "../../../shared/owed.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Role } from "../../../../records/types/role.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { EmploymentContract } from "../../../../records/types/employment-contract.record.ts";

// APQC PCF 8.0, element 10469, name: "Manage employee onboarding"
// APQC PCF 8.0, element 10469, definition: "Creating and maintaining various employee on-boarding programs typically known as induction programs in order to ensure that the new employees are effectively introduced to the organization and its existing employees. Examine and evaluate the performance of these induction programs. Execute these programs on the ground level."
// Ours, printed from the slots below, name: "Run the process for bringing a new person into the business"
// Ours, printed from the slots below, definition: "Run the process for bringing a new person into the business, so that bringing a new person into the business comes out the same way each time, whoever does the work. What starts it is stated by the employment contract record. What it takes in is stated by the role record, the policy record and the process record. The steps are stated by the training plan record. The rules it is held to are stated by the policy record. What comes out is stated by the people record and the training record. Whether it goes right is seen from onboarding progress, which activity 7.3.1.3 computes. Who answers for it is stated by the training plan record. It starts when a hire is signed. It reads the people, role, policy, process and connection records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the people, training plan and training record records. It raises a request to provision access. It computes onboarding progress."
export const e7_3_1: Element = {
  id: "7.3.1", level: 3, parent: E7_3,
  pcf_id: 10469,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: People, words: "bringing a new person into the business" }, {
    start: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Role }, { record: Policy }, { record: Process }], TEMPLATE_DRAFT),
    steps: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: People }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    watched: proposed({ computed: OnboardingProgressComputation, from: E7_3_1_3 }, TEMPLATE_DRAFT),
    owner: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: OnboardingProgress, type: "computed", place: "inside", by: OnboardingProgressComputation },
    { record: ProvisionAccessRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Role, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: HireSigned }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the new employees are effectively introduced to the organization", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
