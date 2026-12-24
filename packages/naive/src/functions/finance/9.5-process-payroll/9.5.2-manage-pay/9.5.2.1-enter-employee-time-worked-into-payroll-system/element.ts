import { E9_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, TimeEntry } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10858, name: "Enter employee time worked into payroll system"
// APQC PCF 8.0, element 10858, definition: "Tracking the number of hours worked for the payroll system. Register the number of hours worked by an employee into the payroll system for the purpose of calculating salaries or wages."
// Ours, printed from the slots below, name: "Enter the information about hours to be paid"
// Ours, printed from the slots below, definition: "Enter the information about hours to be paid, so that anyone who may see it can rely on what is on record about hours to be paid. What it says is stated by the pay run record. Where it comes from is stated by the time entry record. What it is used for is stated by the pay run record. That it is right is shown by the timesheet record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long pay details are kept. It starts when a pay period ends. It reads the time entry, people and connection records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run record."
export const e9_5_2_1: Element = {
  id: "9.5.2.1", level: 4, parent: E9_5_2,
  pcf_id: 10858,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.43), content: proposed("enter", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: PayRun, words: "hours to be paid" }, {
    holds: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    source: proposed({ record: TimeEntry }, TEMPLATE_DRAFT),
    used_for: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    correct: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long pay details are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
