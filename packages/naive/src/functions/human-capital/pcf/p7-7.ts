// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7, E7_7_8_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { InformationTemplate } from "../../metamodel/head-nouns.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const WorkforceInsightsComputation = owed("workforce-insights", "computation", "a computation with no module yet");
const HrReportDocument = owed("hr-report", "document-kind", "a document kind with no module yet", "hr-report");
const EmployeeSuggestion = owed("employee-suggestion", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 17056, name: "Manage employee information and analytics"
// APQC PCF 8.0, element 17056, definition: "Managing the employee reporting processes, employee inquiry process, employee information and data, and the HR information systems. Create and administer the employee metrics. Develop and handle the time and attendance systems. Refurbish the indicators for employee retention and motivation. Suggested KPIs"
// Ours, printed from the slots below, name: "Manage the information about the workforce, as records, reports and figures"
// Ours, printed from the slots below, definition: "Manage the information about the workforce, as records, reports and figures, so that anyone who may see it can rely on what is on record about the workforce, as records, reports and figures. What it says is stated by the people record, the timesheet record and the employee suggestion record. Where it comes from is stated by the people record. What it is used for is stated by the hr-report record and workforce insights, which activity 7.7.8.2 computes. That it is right is shown by the people record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when someone asks for a report on the workforce, a person who works on the business asks a question, the intake of a new business is finished, a hire is signed, a person changes seat, a retention date passes, an HR system is added, an HR system fails, a measure of the workforce is added, a period ends, a period starts, a person submits hours, a person asks a question the reports cannot answer, a workforce analysis design is accepted or an employee suggestion arrives. It reads the team plan, hr objective realization, policy, money summary, metric, obligation, connection, role, goal and activity summary records. It is held to the delegation, decision rights and publication policy records and the rule that no personal data goes beyond what the work needs. The human capital agent performs it. It writes the employee case, people, timesheet, shift schedule and employee suggestion records. It raises a HR system connection request, an employee measure request and a request to send insights. It computes employee measure readings, hours worked, workforce analysis and workforce insights. It compiles hr-report."
export const e7_7: Element = {
  id: "7.7", level: 2, parent: E7,
  pcf_id: 17056,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: People, words: "the workforce, as records, reports and figures" }, {
    holds: proposed([{ record: People }, { record: Timesheet }, { record: EmployeeSuggestion }], TEMPLATE_DRAFT),
    source: proposed({ record: People }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: HrReportDocument }, { computed: WorkforceInsightsComputation, from: E7_7_8_2 }], TEMPLATE_DRAFT),
    correct: proposed({ record: People }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
