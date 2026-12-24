import { E9_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EmployeeCase, EmploymentContract, FinanceAgent, TimeEntry } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

const PayrollQuestionAsked = owed("payroll-question-asked", "trigger", "a request with no module yet", "an employee asks a question about their pay");

// APQC PCF 8.0, element 10865, name: "Respond to employee payroll inquiries"
// APQC PCF 8.0, element 10865, definition: "Addressing salary-related queries raised by employees."
// Ours, printed from the slots below, name: "Answer each request for an explanation or a correction of someone's own pay"
// Ours, printed from the slots below, definition: "Answer each request for an explanation or a correction of someone's own pay, so that whoever asks for an explanation or a correction of someone's own pay gets a fair answer in time. Who asks is stated by the employee case record. What is asked is stated by the employee case record. What entitles them to it is stated by the employment contract record and the pay run record. Who may answer it is stated by the activity assignments record and the element owners record. By when it is answered is stated by nothing, because no record gives a question about pay a date to be answered by. The answer, and why, is stated by the employee case record and the pay run record. It starts when an employee asks a question about their pay. It reads the pay run, time entry and people records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run record."
export const e9_5_2_8: Element = {
  id: "9.5.2.8", level: 4, parent: E9_5_2,
  pcf_id: 10865,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.42), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: EmployeeCase, words: "an explanation or a correction of someone's own pay" }, {
    asker: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
    asked: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: EmploymentContract }, { record: PayRun }], TEMPLATE_DRAFT),
    answered_by: proposed([{ record: ActivityAssignments }, { record: ElementOwners }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives a question about pay a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed([{ record: EmployeeCase }, { record: PayRun }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: PayrollQuestionAsked }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
