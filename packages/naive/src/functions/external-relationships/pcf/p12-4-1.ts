// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_4 } from "./handles.ts";
import { E6_1_2, E6_2_1, E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E9_7_6 } from "../../finance/pcf/handles.ts";
import { E7_3_2 } from "../../human-capital/pcf/handles.ts";
import { E8_7_6 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_6, E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_3, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_2_3 } from "../../supply-chain/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PolicyTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CodeOfEthicsDocument = owed("code-of-ethics", "document-kind", "a document kind with no module yet", "code of ethics");
const AdoptThePolicyRequest = owed("adopt-the-policy", "request", "a request kind with no module yet", "adopt the policy");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PolicyChanged = owed("policy-changed", "trigger", "an event with no module yet", "a policy changes");
const ValuesChanged = owed("values-changed", "trigger", "an event with no module yet", "the values change");

// APQC PCF 8.0, element 11044, name: "Create ethics policies"
// APQC PCF 8.0, element 11044, definition: "Creating a code of ethics that communicate the organization's philosophy to employees, vendors, customers, clients, and the public."
// Ours, printed from the slots below, name: "Write the policy on right and wrong at work"
// Ours, printed from the slots below, definition: "Write the policy on right and wrong at work, so that every case of right and wrong at work is decided the same way, without asking each time. The rules are stated by the code of ethics record, the values record and the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the audit finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the values change or a policy changes. It reads the values and policy records. It is held to the publication policy record. The external relationships agent performs it. It raises a request to adopt the policy. It compiles code of ethics."
export const e12_4_1: Element = {
  id: "12.4.1", level: 3, parent: E12_4,
  pcf_id: 11044,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Values, words: "right and wrong at work" }, {
    rules: proposed([{ record: CodeOfEthicsDocument }, { record: Values }, { record: Policy }], TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CodeOfEthicsDocument, type: "compiled", place: "inside" },
    { record: AdoptThePolicyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Values, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ValuesChanged },
    { kind: "event", ref: PolicyChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_7_6,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_1_2,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E7_3_2,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
