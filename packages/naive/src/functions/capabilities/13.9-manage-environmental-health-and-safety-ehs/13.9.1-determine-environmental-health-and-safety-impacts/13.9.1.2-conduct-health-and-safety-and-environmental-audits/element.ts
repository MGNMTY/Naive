import { E13_9_1, E13_9_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EhsAuditRequest } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../../records/types/audit.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 11187, name: "Conduct health and safety and environmental audits"
// APQC PCF 8.0, element 11187, definition: "Conducting an inspection to verify that the organization adequately complies with the environmental, health, and safety standards. Audit procedures and records regarding responsibility for the environment, health, and safety."
// Ours, printed from the slots below, name: "Arrange the assessment of health, safety and environmental care at each site"
// Ours, printed from the slots below, definition: "Arrange the assessment of health, safety and environmental care at each site, so that whether health, safety and environmental care at each site is good enough is known from evidence, and something is done about it. What is looked at is stated by the fixed asset record, the lease record and the hazardous substance record. It is held against the obligation record. The evidence is stated by an EHS audit request that activity 13.9.1.2 raises and the audit record. What was found is stated by the audit finding record. Who judges is stated by the audit record. What is done about it is stated by the corrective action record. It starts when a product is added, a site is added, an asset is added, a supplier is added or the yearly EHS review falls due. It reads the obligation, fixed asset, lease and hazardous substance records. The capabilities agent performs it. It raises an EHS audit request."
export const e13_9_1_2: Element = {
  id: "13.9.1.2", level: 4, parent: E13_9_1,
  pcf_id: 11187,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: FixedAsset, words: "health, safety and environmental care at each site" }, {
    of: proposed([{ record: FixedAsset }, { record: Lease }, { record: HazardousSubstance }], TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed([{ request: EhsAuditRequest, raised_by: E13_9_1_2 }, { record: Audit }], TEMPLATE_DRAFT),
    found: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    by: proposed({ record: Audit }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsAuditRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
