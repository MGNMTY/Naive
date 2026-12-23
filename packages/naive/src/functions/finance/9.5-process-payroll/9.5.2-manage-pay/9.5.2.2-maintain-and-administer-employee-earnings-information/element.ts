import { E9_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CompensationPlan, EmploymentContract, FinanceAgent, TimeEntry } from "../../../../shared/owed.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 10859, name: "Maintain and administer employee earnings information"
// APQC PCF 8.0, element 10859, definition: "Tracking and oversee salary breakups of employees. This process requires the organization to manage and update information pertaining to the structure of every employee's salary. This would involve the updating any changes to the salary structures of the employees, in a central repository which can be accessed by pertinent departments."
// Ours, printed from the slots below, name: "Keep the information about each person's salary and other earnings"
// Ours, printed from the slots below, definition: "Keep the information about each person's salary and other earnings, so that anyone who may see it can rely on what is on record about each person's salary and other earnings. What it says is stated by the pay run record. Where it comes from is stated by the employment contract record, the compensation plan record and the time entry record. What it is used for is stated by the payment record. That it is right is shown by the employment contract record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long pay details are kept. It starts when a pay period ends. It reads the people and time entry records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run record."
export const e9_5_2_2: Element = {
  id: "9.5.2.2", level: 4, parent: E9_5_2,
  pcf_id: 10859,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.44), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: PayRun, words: "each person's salary and other earnings" }, {
    holds: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    source: proposed([{ record: EmploymentContract }, { record: CompensationPlan }, { record: TimeEntry }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Payment }, TEMPLATE_DRAFT),
    correct: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long pay details are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TimeEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
