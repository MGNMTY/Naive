// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_3 } from "./handles.ts";
import { E10_1_4, E10_3_2, E10_3_3, E10_4_7, E10_4_8, E10_4_11 } from "../../assets/pcf/handles.ts";
import { E9_7_6, E9_11_9 } from "../../finance/pcf/handles.ts";
import { E8_5_5 } from "../../it/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_3_4, E4_4_3 } from "../../supply-chain/pcf/handles.ts";
import { NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PolicyTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PolicyChangeDecision = owed("policy-change", "decision", "a decision kind with no module yet", "policy change");
const AmendAFunctionsPolicyRequest = owed("amend-a-functions-policy", "request", "a request kind with no module yet", "amend a function's policy");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CorrectiveActionFoundRuleWrongOrMissing = owed("corrective-action-found-rule-wrong-or-missing", "trigger", "an event with no module yet", "a corrective action finds a rule wrong or missing");
const PolicyExceptionAsked = owed("policy-exception-asked", "trigger", "a request with no module yet", "a function asks to depart from a rule");

// APQC PCF 8.0, element 11206, name: "Amend or create policy"
// APQC PCF 8.0, element 11206, definition: "Crafting a new framework of policies and procedures for deploying remediation efforts, or change existing policies and procedures. Adapt the policy structure to the context of the apposite national and international regulatory frameworks."
// Ours, printed from the slots below, name: "Amend the policy on work a rule got wrong or left out"
// Ours, printed from the slots below, definition: "Amend the policy on work a rule got wrong or left out, so that every case of work a rule got wrong or left out is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the corrective action record and the audit finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a corrective action finds a rule wrong or missing or a function asks to depart from a rule. It reads the corrective action, policy, control, risk and decision rights records. It is held to the decision rights record. The risk and compliance agent performs it. It writes the policy and policy exception records. It records the policy change decision. It raises a request to amend a function's policy."
export const e11_3_6: Element = {
  id: "11.3.6", level: 3, parent: E11_3,
  pcf_id: 11206,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("amend", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "work a rule got wrong or left out" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: CorrectiveAction }, { record: AuditFinding }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: PolicyException, type: "stored", place: "inside" },
    { record: PolicyChangeDecision, type: "stored", place: "inside" },
    { record: AmendAFunctionsPolicyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CorrectiveAction, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: Risk, place: "inside" },
    { record: DecisionRights, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CorrectiveActionFoundRuleWrongOrMissing },
    { kind: "request", ref: PolicyExceptionAsked },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E9_7_6,"kind":"control"},{"to":E9_11_9,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_3_2,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E10_4_7,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E4_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};
