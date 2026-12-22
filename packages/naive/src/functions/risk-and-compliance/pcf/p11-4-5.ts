// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_1_2, E11_1_3, E11_3_1, E11_4, E11_4_1, E11_4_2, E11_4_5 } from "./handles.ts";
import { E13_4_1 } from "../../capabilities/pcf/handles.ts";
import { E9_8_1 } from "../../finance/pcf/handles.ts";
import { E8_3_1, E8_3_2, E8_3_4, E8_3_7 } from "../../it/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate } from "../../metamodel/head-nouns.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { LegalHold } from "../../../records/types/legal-hold.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const FunctionControlSetDocument = owed("function-control-set", "document-kind", "a document kind with no module yet", "function control set");
const AdoptControlSetRequest = owed("adopt-control-set", "request", "a request kind with no module yet", "adopt control set");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ContinuityPlanChanged = owed("continuity-plan-changed", "trigger", "an event with no module yet", "a continuity plan changes");
const ControlChanged = owed("control-changed", "trigger", "an event with no module yet", "a control changes");
const LegalHoldChanged = owed("legal-hold-changed", "trigger", "an event with no module yet", "a legal hold changes");
const ObligationChanged = owed("obligation-changed", "trigger", "an event with no module yet", "an obligation changes");
const PolicyChanged = owed("policy-changed", "trigger", "an event with no module yet", "a policy changes");
const PolicyExceptionChanged = owed("policy-exception-changed", "trigger", "an event with no module yet", "a policy exception changes");
const RiskChanged = owed("risk-changed", "trigger", "an event with no module yet", "a risk changes");

// APQC PCF 8.0, element 16471, name: "Share knowledge of specific risks across other parts of the organization"
// APQC PCF 8.0, element 16471, definition: "Sharing information about risks and resilience strategies of business operations across the organization so that prospective risks can be avoided."
// Ours, printed from the slots below, name: "Share the communication about the one set of risks and controls each function must follow"
// Ours, printed from the slots below, definition: "Share the communication about the one set of risks and controls each function must follow, so that the people the one set of risks and controls each function must follow matters to know what they need to know, in time to use it. Whom it is for is stated by the function control set record. What it says is stated by the function control set record. In whose name it is sent is stated by nothing, because code compiles the set and names no sender. Where and when it reaches them is stated by a request to adopt control set that process 11.4.5 raises. What it changed is seen from a request to adopt control set that process 11.4.5 raises. It goes out only once approved by the publication policy record. It starts when a policy changes, a control changes, an obligation changes, a risk changes, a legal hold changes, a policy exception changes or a continuity plan changes. It reads the policy, control, obligation, risk, legal hold, policy exception, continuity plan and publication policy records. It is held to the publication policy record. The risk and compliance agent performs it. It raises a request to adopt control set. It compiles function control set."
export const e11_4_5: Element = {
  id: "11.4.5", level: 3, parent: E11_4,
  pcf_id: 16471,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("share", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CommunicationTemplate, { of: FunctionControlSetDocument, words: "the one set of risks and controls each function must follow" }, {
    audience: proposed({ record: FunctionControlSetDocument }, TEMPLATE_DRAFT),
    message: proposed({ record: FunctionControlSetDocument }, TEMPLATE_DRAFT),
    sender: proposed({ none: "code compiles the set and names no sender" }, TEMPLATE_DRAFT),
    channel: proposed({ request: AdoptControlSetRequest, raised_by: E11_4_5 }, TEMPLATE_DRAFT),
    effect: proposed({ request: AdoptControlSetRequest, raised_by: E11_4_5 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FunctionControlSetDocument, type: "compiled", place: "inside" },
    { record: AdoptControlSetRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: LegalHold, place: "inside" },
    { record: PolicyException, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: PublicationPolicy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PolicyChanged },
    { kind: "event", ref: ControlChanged },
    { kind: "event", ref: ObligationChanged },
    { kind: "event", ref: RiskChanged },
    { kind: "event", ref: LegalHoldChanged },
    { kind: "event", ref: PolicyExceptionChanged },
    { kind: "event", ref: ContinuityPlanChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_2_7,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E8_3_2,"kind":"input"},{"to":E8_3_4,"kind":"input"},{"to":E9_8_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E11_4_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E8_3_7,"kind":"input"},{"to":E11_1_3,"kind":"input"},{"to":E11_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
