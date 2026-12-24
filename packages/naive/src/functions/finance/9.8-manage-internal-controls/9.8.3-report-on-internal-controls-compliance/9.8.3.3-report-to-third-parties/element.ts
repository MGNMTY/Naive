import { E9_8_2_1, E9_8_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ControlEffectiveness, ControlEffectivenessComputation, ControlsReportDocument, FinanceAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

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
