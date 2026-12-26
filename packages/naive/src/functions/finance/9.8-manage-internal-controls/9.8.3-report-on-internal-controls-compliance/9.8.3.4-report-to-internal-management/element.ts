import { E9_8_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ControlsReportDocument, FinanceAgent } from "../../../../shared/owed.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Board } from "../../../../../records/types/board.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";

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
    source: proposed([{ record: Control }, { record: ControlTest }, { record: AuditFinding }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets when managers need it" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ControlsReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: CorrectiveAction, place: "inside" },
    { record: Board, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
