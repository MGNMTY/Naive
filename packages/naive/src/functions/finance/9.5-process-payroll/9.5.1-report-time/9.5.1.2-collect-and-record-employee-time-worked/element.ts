import { E9_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, TimePolicyControl } from "../../../../shared/owed.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10854, name: "Collect and record employee time worked"
// APQC PCF 8.0, element 10854, definition: "Tracking billing hours of each employee on daily basis."
// Ours, printed from the slots below, name: "Collect the information about each person's hours, day by day"
// Ours, printed from the slots below, definition: "Collect the information about each person's hours, day by day, so that anyone who may see it can rely on what is on record about each person's hours, day by day. What it says is stated by the timesheet record. Where it comes from is stated by the people record, the project record and the service engagement record. What it is used for is stated by the pay run record. That it is right is shown by the timesheet record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long hours and leave are kept. It starts when a pay period ends or a person logs time. It reads the timesheet, people, service engagement, project and shift schedule records. It is held to the time policy record. The finance agent performs it. It writes the timesheet record."
export const e9_5_1_2: Element = {
  id: "9.5.1.2", level: 4, parent: E9_5_1,
  pcf_id: 10854,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("collect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Timesheet, words: "each person's hours, day by day" }, {
    holds: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    source: proposed([{ record: People }, { record: Project }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    used_for: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    correct: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long hours and leave are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Timesheet, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Timesheet, place: "inside" },
    { record: People, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Project, place: "inside" },
    { record: ShiftSchedule, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TimePolicyControl, source: E9_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
