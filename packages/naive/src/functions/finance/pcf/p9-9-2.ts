// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_3_2, E9_3_4, E9_9, E9_9_2 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { TaxComplianceComputation } from "../../metamodel/owed-computations.ts";
import { TaxPlanningDecision } from "../../metamodel/owed-decisions.ts";
import { FixedAssetTaxScheduleDocument, TaxReturnDocument } from "../../metamodel/owed-documents.ts";
import { TaxCompliance } from "../../metamodel/owed-records.ts";
import { FileRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { PeriodEnded, TaxFilingDateNear } from "../../metamodel/owed-triggers.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10766, name: "Process taxes"
// APQC PCF 8.0, element 10766, definition: "Processing the taxes of the organization in line with the regional taxation structure, including corporate, property, excise, and service taxes."
export const e9_9_2: Element = {
  id: "9.9.2", level: 3, parent: E9_9,
  pcf_id: 10766,
  verb: { generic: hole("not derived yet"), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: TaxReturnDocument, type: "compiled", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: TaxCompliance, type: "computed", place: "inside", by: TaxComplianceComputation },
    { record: TaxPlanningDecision, type: "stored", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: FixedAssetTaxScheduleDocument, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Obligation, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: TaxFilingDateNear },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10930, name: "Perform tax planning/strategy"
// APQC PCF 8.0, element 10930, definition: "Creating and implementing strategies for taxes to be paid or collected by the business."
export const e9_9_2_1: Element = {
  id: "9.9.2.1", level: 4, parent: E9_9_2,
  pcf_id: 10930,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TaxPlanningDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10931, name: "Prepare tax returns"
// APQC PCF 8.0, element 10931, definition: "Preparing and submitting tax reports for every employee to the tax department in order to show the tax paid and deducted from their salaries in the year."
export const e9_9_2_2: Element = {
  id: "9.9.2.2", level: 4, parent: E9_9_2,
  pcf_id: 10931,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: TaxReturnDocument, type: "compiled", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: FixedAssetTaxScheduleDocument, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("show the tax paid", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10932, name: "Prepare foreign taxes"
// APQC PCF 8.0, element 10932, definition: "Preparing reports about paid or accrued foreign taxes to an overseas country."
export const e9_9_2_3: Element = {
  id: "9.9.2.3", level: 4, parent: E9_9_2,
  pcf_id: 10932,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TaxReturnDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10933, name: "Calculate deferred taxes"
// APQC PCF 8.0, element 10933, definition: "Calculating the income that has been realized when the tax on that income has not."
export const e9_9_2_4: Element = {
  id: "9.9.2.4", level: 4, parent: E9_9_2,
  pcf_id: 10933,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.46), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: FixedAssetTaxScheduleDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10934, name: "Account for taxes"
// APQC PCF 8.0, element 10934, definition: "Managing the organization's financial accounts for the purpose of taxation. Prepare and maintain the tax paid by the organization to the country they have business in."
export const e9_9_2_5: Element = {
  id: "9.9.2.5", level: 4, parent: E9_9_2,
  pcf_id: 10934,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("taxation", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10935, name: "Monitor tax compliance"
// APQC PCF 8.0, element 10935, definition: "Checking and correcting the tax policies according to the rules and regulations set by the organization."
export const e9_9_2_6: Element = {
  id: "9.9.2.6", level: 4, parent: E9_9_2,
  pcf_id: 10935,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TaxCompliance, type: "computed", place: "inside", by: TaxComplianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: TaxReturnDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10936, name: "Address tax inquiries"
// APQC PCF 8.0, element 10936, definition: "Addressing any tax queries by any regulatory or government authorities. Review historical records related to taxation within the organization in order to respond to queries."
export const e9_9_2_7: Element = {
  id: "9.9.2.7", level: 4, parent: E9_9_2,
  pcf_id: 10936,
  verb: { generic: hole("not derived yet"), content: proposed("address", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TaxCompliance, type: "computed", place: "inside", by: TaxComplianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxReturnDocument, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
