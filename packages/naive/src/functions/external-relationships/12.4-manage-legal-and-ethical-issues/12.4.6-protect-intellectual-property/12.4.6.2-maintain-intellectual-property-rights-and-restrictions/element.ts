import { E12_4_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, ProtectTheRightRequest } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { IpAsset } from "../../../../../records/types/ip-asset.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 11063, name: "Maintain intellectual property rights and restrictions"
// APQC PCF 8.0, element 11063, definition: "Managing the upkeep of intellectual property rights by creating and managing a framework of rules, policies, procedures, and restrictions. Outline a clear policy for any possible scenario of their use by any external agent."
// Ours, printed from the slots below, name: "Keep up the policy on using the business's inventions, written works and names"
// Ours, printed from the slots below, definition: "Keep up the policy on using the business's inventions, written works and names, so that every case of using the business's inventions, written works and names is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the audit finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the ip asset and policy records. It is held to the decision rights record. The external relationships agent performs it. It raises a request to protect the right."
export const e12_4_6_2: Element = {
  id: "12.4.6.2", level: 4, parent: E12_4_6,
  pcf_id: 11063,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.52), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: IpAsset, words: "using the business's inventions, written works and names" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProtectTheRightRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IpAsset, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
