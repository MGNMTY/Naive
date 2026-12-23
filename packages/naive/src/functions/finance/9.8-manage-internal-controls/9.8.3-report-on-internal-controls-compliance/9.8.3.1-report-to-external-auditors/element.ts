import { E9_8_2_1, E9_8_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ControlEffectiveness, ControlEffectivenessComputation, ControlsReportDocument, DeliverReportRequest, FinanceAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { Audit } from "../../../../../records/types/audit.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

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
