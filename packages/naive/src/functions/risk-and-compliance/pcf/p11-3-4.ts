// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_2_1, E11_3, E11_3_6 } from "./handles.ts";
import { E10_4_7, E10_4_8 } from "../../assets/pcf/handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_4_8 } from "../../external-relationships/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { AssessmentTemplate } from "../../metamodel/head-nouns.ts";
import { AuthorityNotice } from "../../../records/types/authority-notice.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { LegalHold } from "../../../records/types/legal-hold.record.ts";
import { LegalMatter } from "../../../records/types/legal-matter.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PrivilegeControl = owed("privilege", "control", "a rule the function views name, with no module yet", "privilege");
const EngageCounselDecision = owed("engage-counsel", "decision", "a decision kind with no module yet", "engage counsel");
const CounselRelationshipRequest = owed("counsel-relationship", "request", "a request kind with no module yet", "counsel relationship");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AuthorityNoticeRaisedLegalQuestion = owed("authority-notice-raised-legal-question", "trigger", "an event with no module yet", "an authority notice opens a legal question");
const ClaimRaisedLegalQuestion = owed("claim-raised-legal-question", "trigger", "an event with no module yet", "a claim opens a legal question");
const DisputeRaisedLegalQuestion = owed("dispute-raised-legal-question", "trigger", "an event with no module yet", "a dispute opens a legal question");
const LegalQuestionAsked = owed("legal-question-asked", "trigger", "a request with no module yet", "another function asks a legal question");
const RemediationRaisedLegalQuestion = owed("remediation-raised-legal-question", "trigger", "an event with no module yet", "a remediation opens a legal question");

// APQC PCF 8.0, element 11204, name: "Investigate legal aspects"
// APQC PCF 8.0, element 11204, definition: "Examining regulatory and legislative frameworks. Obligate the organization to remediate any damages through compensations, fines, and any other remedial efforts necessitated to correct the situations. Analyze local environmental laws, binding international covenants, etc. in order to examine legal accuracy about the rules and procedures."
// Ours, printed from the slots below, name: "Make the assessment of the business's legal position after harm or in a dispute"
// Ours, printed from the slots below, definition: "Make the assessment of the business's legal position after harm or in a dispute, so that whether the business's legal position after harm or in a dispute is good enough is known from evidence, and something is done about it. What is looked at is stated by the legal matter record. It is held against the obligation record and the contract record. The evidence is stated by the corrective action record, the authority notice record and the legal hold record. What was found is stated by the legal matter record. Who judges is stated by the legal matter record and the decision rights record. What is done about it is stated by the engage counsel decision and the legal hold record. It starts when a remediation opens a legal question, a dispute opens a legal question, a claim opens a legal question, an authority notice opens a legal question or another function asks a legal question. It reads the corrective action, authority notice, contract, risk and obligation records. It is held to the decision rights and privilege records. The risk and compliance agent performs it. It writes the legal matter and legal hold records. It records the engage counsel decision. It raises a counsel relationship request."
export const e11_3_4: Element = {
  id: "11.3.4", level: 3, parent: E11_3,
  pcf_id: 11204,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: LegalMatter, words: "the business's legal position after harm or in a dispute" }, {
    of: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    against: proposed([{ record: Obligation }, { record: Contract }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: CorrectiveAction }, { record: AuthorityNotice }, { record: LegalHold }], TEMPLATE_DRAFT),
    found: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    by: proposed([{ record: LegalMatter }, { record: DecisionRights }], TEMPLATE_DRAFT),
    next: proposed([{ decision: EngageCounselDecision }, { record: LegalHold }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: LegalMatter, type: "stored", place: "inside" },
    { record: LegalHold, type: "stored", place: "inside" },
    { record: EngageCounselDecision, type: "stored", place: "inside" },
    { record: CounselRelationshipRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CorrectiveAction, place: "inside" },
    { record: AuthorityNotice, place: "inside" },
    { record: Contract, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: PrivilegeControl, source: E11 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RemediationRaisedLegalQuestion },
    { kind: "event", ref: DisputeRaisedLegalQuestion },
    { kind: "event", ref: ClaimRaisedLegalQuestion },
    { kind: "event", ref: AuthorityNoticeRaisedLegalQuestion },
    { kind: "request", ref: LegalQuestionAsked },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("examine legal accuracy about the rules", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E12_4_8,"kind":"input"},{"to":E11_2_1,"kind":"input"},{"to":E10_4_7,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E11_3_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
