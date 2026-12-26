import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_6, E13_7_3, E13_8_11, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_4_4 } from "../../../external-relationships/handles.ts";
import { E9_8, E9_8_2_1 } from "../../handles.ts";
import { E8_3_1, E8_3_3 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ReportTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_1_2, E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { ControlEffectiveness, ControlEffectivenessComputation, ControlsReportDocument, FinanceAgent, PeriodEnded } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";

const AuditorAskedForControlsReport = owed("auditor-asked-for-controls-report", "trigger", "a request with no module yet", "an auditor asks for a report on the controls");
const RegulatorAskedForControlsReport = owed("regulator-asked-for-controls-report", "trigger", "a request with no module yet", "a regulator asks for a report on the controls");

// APQC PCF 8.0, element 10764, name: "Report on internal controls compliance"
// APQC PCF 8.0, element 10764, definition: "Reporting on internal controls compliance to the appropriate authority, including IT regulations and pertinent data."
// Ours, printed from the slots below, name: "Write the report on control over the books and the money"
// Ours, printed from the slots below, definition: "Write the report on control over the books and the money, so that its readers know how control over the books and the money stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by nothing, because the design does not say what each reader decides with it. The period it covers is stated by the controls report record. What it says is stated by the controls report record. Its figures come from the control test record and control effectiveness, which activity 9.8.2.1 computes. When it is due is stated by the obligation record. Who stands behind it is stated by the publication policy record. It starts when a period ends, an auditor asks for a report on the controls or a regulator asks for a report on the controls. It reads the control, control test, board, audit, audit finding, corrective action, obligation, service and request records. It is held to the publication policy record. The finance agent performs it. It writes the request record. It compiles controls report."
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
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Board, place: "inside" },
    { record: Audit, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: CorrectiveAction, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Service, place: "inside" },
    { record: Request, place: "inside" },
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
