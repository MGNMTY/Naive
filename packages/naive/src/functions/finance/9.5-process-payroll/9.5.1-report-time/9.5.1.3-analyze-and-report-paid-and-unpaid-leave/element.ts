import { E9_5_1, E9_5_1_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, LeaveAndUtilization, LeaveAndUtilizationComputation, TimePolicyControl } from "../../../../shared/owed.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10855, name: "Analyze and report paid and unpaid leave"
// APQC PCF 8.0, element 10855, definition: "Tracking leaves allowed and taken by employees."
// Ours, printed from the slots below, name: "Prepare the report on each person's paid and unpaid leave"
// Ours, printed from the slots below, definition: "Prepare the report on each person's paid and unpaid leave, so that its readers know how each person's paid and unpaid leave stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record says who reads the leave figures. What they decide with it is stated by nothing, because no record says what is decided with the leave figures. The period it covers is stated by leave and utilization, which activity 9.5.1.3 computes. What it says is stated by leave and utilization, which activity 9.5.1.3 computes. Its figures come from the timesheet record and the people record. When it is due is stated by nothing, because it is worked out again each time it is read. Who stands behind it is stated by the element owners record. It starts when the timesheet record is written or the policy record is written. It reads the timesheet, policy and people records. It is held to the time policy record. The finance agent performs it. It computes leave and utilization."
export const e9_5_1_3: Element = {
  id: "9.5.1.3", level: 4, parent: E9_5_1,
  pcf_id: 10855,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.61), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: LeaveAndUtilization, words: "each person's paid and unpaid leave" }, {
    readers: proposed({ none: "no record says who reads the leave figures" }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what is decided with the leave figures" }, TEMPLATE_DRAFT),
    period: proposed({ computed: LeaveAndUtilizationComputation, from: E9_5_1_3 }, TEMPLATE_DRAFT),
    content: proposed({ computed: LeaveAndUtilizationComputation, from: E9_5_1_3 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Timesheet }, { record: People }], TEMPLATE_DRAFT),
    due: proposed({ none: "it is worked out again each time it is read" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Timesheet, place: "inside" },
    { record: Policy, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TimePolicyControl, source: E9_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
