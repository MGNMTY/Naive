import { E10_4_11 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, AuditPackDocument, HazardousWasteAndTransportRulesControl } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../../records/types/audit.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { WasteManifest } from "../../../../../records/types/waste-manifest.record.ts";

// APQC PCF 8.0, element 12183, name: "Manage compliance audits"
// APQC PCF 8.0, element 12183, definition: "Planning, supporting, and documenting hazardous material audits."
// Ours, printed from the slots below, name: "Prepare the assessment of the keeping and disposal of hazardous materials"
// Ours, printed from the slots below, definition: "Prepare the assessment of the keeping and disposal of hazardous materials, so that whether the keeping and disposal of hazardous materials is good enough is known from evidence, and something is done about it. What is looked at is stated by the hazardous substance record and the waste manifest record. It is held against the obligation record and the audit record. The evidence is stated by the hazardous material audit pack record. What was found is stated by the audit finding record. Who judges is stated by the audit record. What is done about it is stated by the corrective action record. It starts when the hazardous substance record is written. It reads the hazardous substance, waste manifest and obligation records. It is held to the hazardous waste and transport rules record. The assets agent performs it. It writes the request record. It compiles hazardous material audit pack."
export const e10_4_11_4: Element = {
  id: "10.4.11.4", level: 4, parent: E10_4_11,
  pcf_id: 12183,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Audit, words: "the keeping and disposal of hazardous materials" }, {
    of: proposed([{ record: HazardousSubstance }, { record: WasteManifest }], TEMPLATE_DRAFT),
    against: proposed([{ record: Obligation }, { record: Audit }], TEMPLATE_DRAFT),
    evidence: proposed({ record: AuditPackDocument }, TEMPLATE_DRAFT),
    found: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    by: proposed({ record: Audit }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AuditPackDocument, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: WasteManifest, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
