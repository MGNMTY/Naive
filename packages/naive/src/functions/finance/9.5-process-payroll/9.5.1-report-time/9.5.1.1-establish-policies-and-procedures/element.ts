import { E9_5_1, E9_5_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate, ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, LeaveAndUtilizationComputation, TimeEntry } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 10853, name: "Establish policies and procedures"
// APQC PCF 8.0, element 10853, definition: "Developing policies and procedures for the HR function to calculate compensation."
// Ours, printed from the slots below, name: "Write the policy on working hours, overtime and leave"
// Ours, printed from the slots below, definition: "Write the policy on working hours, overtime and leave, so that every case of working hours, overtime and leave is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from leave and utilization, which activity 9.5.1.3 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for recording hours and leave, so that recording hours and leave comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the people record, the project record and the service engagement record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the time entry record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when a pay period ends or a person logs time. It reads the people record. It is held to the time policy record. The finance agent performs it. It writes the policy record."
export const e9_5_1_1: Element = {
  id: "9.5.1.1", level: 4, parent: E9_5_1,
  pcf_id: 10853,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: TimeEntry, words: "working hours, overtime and leave" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: LeaveAndUtilizationComputation, from: E9_5_1_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: TimeEntry, words: "recording hours and leave" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed([{ record: People }, { record: Project }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed({ record: TimeEntry }, TEMPLATE_DRAFT),
      watched: proposed({ record: Process }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: People, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
