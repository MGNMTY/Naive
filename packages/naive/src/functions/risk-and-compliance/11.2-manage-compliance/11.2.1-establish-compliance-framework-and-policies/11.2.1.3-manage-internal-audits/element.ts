import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_1 } from "../../../handles.ts";
import { RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../../records/types/audit.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 14133, name: "Manage internal audits"
// APQC PCF 8.0, element 14133, definition: "Managing accounts and prepare regular reports on financial performance."
// Ours, printed from the slots below, name: "Run the assessment of each rule and control the business set itself"
// Ours, printed from the slots below, definition: "Run the assessment of each rule and control the business set itself, so that whether each rule and control the business set itself is good enough is known from evidence, and something is done about it. What is looked at is stated by the audit record. It is held against the audit record and the policy record. The evidence is stated by the control record. What was found is stated by the audit finding record and the audit record. Who judges is stated by the audit record. What is done about it is stated by the audit finding record. It starts when the policy record is written or the control record is written. It reads the policy and control records. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the audit and audit finding records."
export const e11_2_1_3: Element = {
  id: "11.2.1.3", level: 4, parent: E11_2_1,
  pcf_id: 14133,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Audit, words: "each rule and control the business set itself" }, {
    of: proposed({ record: Audit }, TEMPLATE_DRAFT),
    against: proposed([{ record: Audit }, { record: Policy }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    found: proposed([{ record: AuditFinding }, { record: Audit }], TEMPLATE_DRAFT),
    by: proposed({ record: Audit }, TEMPLATE_DRAFT),
    next: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Audit, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
