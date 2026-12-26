import { E9_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, LeaveAndUtilization, LeaveAndUtilizationComputation, TimePolicyControl } from "../../../../shared/owed.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10856, name: "Monitor regular, overtime, and other hours"
// APQC PCF 8.0, element 10856, definition: "Observing the number of hours worked by an employees on daily basis. Track the number of hours worked by an employee, as well as the number of hours worked beyond normal working hour's according to company standards."
// Ours, printed from the slots below, name: "Run the controls on normal hours and overtime"
// Ours, printed from the slots below, definition: "Run the controls on normal hours and overtime, so that a mistake or a fraud in normal hours and overtime is stopped, or seen soon after. The risk it holds down is stated by the control record. What it checks or limits is stated by the policy record and the timesheet record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the timesheet record. What follows when it fails is stated by nothing, because no record says what follows once hours are over the limit. It starts when the timesheet record is written or the policy record is written. It reads the timesheet, policy, shift schedule and people records. It is held to the time policy record. The finance agent performs it. It computes leave and utilization."
export const e9_5_1_4: Element = {
  id: "9.5.1.4", level: 4, parent: E9_5_1,
  pcf_id: 10856,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Timesheet, words: "normal hours and overtime" }, {
    risk: proposed({ record: Control }, TEMPLATE_DRAFT),
    check: proposed([{ record: Policy }, { record: Timesheet }], TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    failed: proposed({ none: "no record says what follows once hours are over the limit" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Timesheet, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ShiftSchedule, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TimePolicyControl, source: E9_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
