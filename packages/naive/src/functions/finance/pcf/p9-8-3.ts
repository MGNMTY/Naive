// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_8, E9_8_2_1, E9_8_3 } from "./handles.ts";
import { E13_6_6, E13_7_3, E13_8_6, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E8_3_1, E8_3_3 } from "../../it/pcf/handles.ts";
import { E11_1_2, E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ControlEffectivenessComputation = owed("control-effectiveness", "computation", "a computation with no module yet");
const ControlsReportDocument = owed("controls-report", "document-kind", "a document kind with no module yet", "controls report");
const ControlEffectiveness = owed("control-effectiveness", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const DeliverReportRequest = owed("deliver-report", "request", "a request kind with no module yet", "deliver a report");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AuditorAskedForControlsReport = owed("auditor-asked-for-controls-report", "trigger", "a request with no module yet", "an auditor asks for a report on the controls");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const RegulatorAskedForControlsReport = owed("regulator-asked-for-controls-report", "trigger", "a request with no module yet", "a regulator asks for a report on the controls");

// APQC PCF 8.0, element 10764, name: "Report on internal controls compliance"
// APQC PCF 8.0, element 10764, definition: "Reporting on internal controls compliance to the appropriate authority, including IT regulations and pertinent data."
// Ours, printed from the slots below, name: "Write the report on control over the books and the money"
// Ours, printed from the slots below, definition: "Write the report on control over the books and the money, so that its readers know how control over the books and the money stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by nothing, because the design does not say what each reader decides with it. The period it covers is stated by the controls report record. What it says is stated by the controls report record. Its figures come from the control test record and control effectiveness, which activity 9.8.2.1 computes. When it is due is stated by the obligation record. Who stands behind it is stated by the publication policy record. It starts when a period ends, an auditor asks for a report on the controls or a regulator asks for a report on the controls. It reads the control, control test, control effectiveness, board and relationship records. It is held to the publication policy record. The finance agent performs it. It raises a request to deliver a report. It compiles controls report."
export const e9_8_3: Element = {
  id: "9.8.3", level: 3, parent: E9_8,
  pcf_id: 10764,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ControlEffectiveness, words: "control over the books and the money" }, {
    readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    decides: proposed({ none: "the design does not say what each reader decides with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: ControlTest }, { computed: ControlEffectivenessComputation, from: E9_8_2_1 }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ControlsReportDocument, type: "compiled", place: "inside" },
    { record: DeliverReportRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: ControlEffectiveness, place: "inside" },
    { record: Board, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "request", ref: AuditorAskedForControlsReport },
    { kind: "request", ref: RegulatorAskedForControlsReport },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E8_3_3,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10923, name: "Report to external auditors"
// APQC PCF 8.0, element 10923, definition: "Reporting to external auditors. This process requires the organization to report to external auditors about the regulations for any critical data that the organization is holding."
// Ours, printed from the slots below, name: "Send the report on control over the books as outside auditors must test it"
// Ours, printed from the slots below, definition: "Send the report on control over the books as outside auditors must test it, so that its readers know how control over the books as outside auditors must test it stands, and can trust the figures without asking again. Who reads it is stated by the artifact record and the relationship record. What they decide with it is stated by the audit record. The period it covers is stated by the controls report record. What it says is stated by the controls report record. Its figures come from the control record, the control test record and control effectiveness, which activity 9.8.2.1 computes. When it is due is stated by nothing, because no record says when the auditors need it. Who stands behind it is stated by the publication policy record. It starts when a period ends, an auditor asks for a report on the controls or a regulator asks for a report on the controls. It reads the control, control test, control effectiveness and relationship records. It is held to the publication policy record. The finance agent performs it. It raises a request to deliver a report. It compiles controls report."
export const e9_8_3_1: Element = {
  id: "9.8.3.1", level: 4, parent: E9_8_3,
  pcf_id: 10923,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Audit, words: "control over the books as outside auditors must test it" }, {
    readers: proposed([{ record: Artifact }, { record: Relationship }], TEMPLATE_DRAFT),
    decides: proposed({ record: Audit }, TEMPLATE_DRAFT),
    period: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Control }, { record: ControlTest }, { computed: ControlEffectivenessComputation, from: E9_8_2_1 }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when the auditors need it" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ControlsReportDocument, type: "compiled", place: "inside" },
    { record: DeliverReportRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: ControlEffectiveness, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_8_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10924, name: "Report to regulators, share-/debt-holders, securities exchanges, etc."
// APQC PCF 8.0, element 10924, definition: "Reporting to regulators, shareholders, debt holders, securities exchanges, etc. about IT regulations and pertinent data."
// Ours, printed from the slots below, name: "Send the report on control over the books as regulators, owners and lenders must see it"
// Ours, printed from the slots below, definition: "Send the report on control over the books as regulators, owners and lenders must see it, so that its readers know how control over the books as regulators, owners and lenders must see it stands, and can trust the figures without asking again. Who reads it is stated by the artifact record and the relationship record. What they decide with it is stated by nothing, because no record says what a regulator, an owner or a lender decides with it. The period it covers is stated by the controls report record. What it says is stated by the controls report record. Its figures come from the control record, the control test record and control effectiveness, which activity 9.8.2.1 computes. When it is due is stated by the obligation record. Who stands behind it is stated by the publication policy record. It starts when a period ends, an auditor asks for a report on the controls or a regulator asks for a report on the controls. It reads the control, control test, control effectiveness and relationship records. It is held to the publication policy record. The finance agent performs it. It raises a request to deliver a report. It compiles controls report."
export const e9_8_3_2: Element = {
  id: "9.8.3.2", level: 4, parent: E9_8_3,
  pcf_id: 10924,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Obligation, words: "control over the books as regulators, owners and lenders must see it" }, {
    readers: proposed([{ record: Artifact }, { record: Relationship }], TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what a regulator, an owner or a lender decides with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Control }, { record: ControlTest }, { computed: ControlEffectivenessComputation, from: E9_8_2_1 }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ControlsReportDocument, type: "compiled", place: "inside" },
    { record: DeliverReportRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: ControlEffectiveness, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_8_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10925, name: "Report to third parties"
// APQC PCF 8.0, element 10925, definition: "Reporting to suppliers, customers, and partners that are doing business with the company about IT regulations and pertinent data."
// Ours, printed from the slots below, name: "Send the report on control over the books as suppliers, customers and partners rely on it"
// Ours, printed from the slots below, definition: "Send the report on control over the books as suppliers, customers and partners rely on it, so that its readers know how control over the books as suppliers, customers and partners rely on it stands, and can trust the figures without asking again. Who reads it is stated by the artifact record and the relationship record. What they decide with it is stated by nothing, because no record says what a supplier, a customer or a partner decides with it. The period it covers is stated by the controls report record. What it says is stated by the controls report record. Its figures come from the control record and control effectiveness, which activity 9.8.2.1 computes. When it is due is stated by nothing, because no record sets when they need it. Who stands behind it is stated by the publication policy record. It starts when a period ends, an auditor asks for a report on the controls or a regulator asks for a report on the controls. It reads the control, control effectiveness and relationship records. It is held to the publication policy record. The finance agent performs it. It compiles controls report."
export const e9_8_3_3: Element = {
  id: "9.8.3.3", level: 4, parent: E9_8_3,
  pcf_id: 10925,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Relationship, words: "control over the books as suppliers, customers and partners rely on it" }, {
    readers: proposed([{ record: Artifact }, { record: Relationship }], TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what a supplier, a customer or a partner decides with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Control }, { computed: ControlEffectivenessComputation, from: E9_8_2_1 }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets when they need it" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ControlsReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: ControlEffectiveness, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_8_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10926, name: "Report to internal management"
// APQC PCF 8.0, element 10926, definition: "Reporting to internal management (all employees, directors, and management) about IT regulations and pertinent data."
// Ours, printed from the slots below, name: "Send the report on control over the books as managers and the board must act on it"
// Ours, printed from the slots below, definition: "Send the report on control over the books as managers and the board must act on it, so that its readers know how control over the books as managers and the board must act on it stands, and can trust the figures without asking again. Who reads it is stated by the artifact record and the board record. What they decide with it is stated by the corrective action record. The period it covers is stated by the controls report record. What it says is stated by the controls report record. Its figures come from the control record, the control test record and control effectiveness, which activity 9.8.2.1 computes. When it is due is stated by nothing, because no record sets when managers need it. Who stands behind it is stated by the artifact record. It starts when a period ends, an auditor asks for a report on the controls or a regulator asks for a report on the controls. It reads the control, control test, control effectiveness and board records. It is held to the publication policy record. The finance agent performs it. It compiles controls report."
export const e9_8_3_4: Element = {
  id: "9.8.3.4", level: 4, parent: E9_8_3,
  pcf_id: 10926,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Board, words: "control over the books as managers and the board must act on it" }, {
    readers: proposed([{ record: Artifact }, { record: Board }], TEMPLATE_DRAFT),
    decides: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    period: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ControlsReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Control }, { record: ControlTest }, { computed: ControlEffectivenessComputation, from: E9_8_2_1 }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets when managers need it" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ControlsReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: ControlEffectiveness, place: "inside" },
    { record: Board, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
