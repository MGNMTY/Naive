// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_2_1, E11_3, E11_3_6 } from "./handles.ts";
import { E10_4_7, E10_4_8 } from "../../assets/pcf/handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_4_8 } from "../../external-relationships/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PrivilegeControl } from "../../metamodel/owed-controls.ts";
import { EngageCounselDecision } from "../../metamodel/owed-decisions.ts";
import { CounselRelationshipRequest } from "../../metamodel/owed-requests.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { AuthorityNoticeRaisedLegalQuestion, ClaimRaisedLegalQuestion, DisputeRaisedLegalQuestion, LegalQuestionAsked, RemediationRaisedLegalQuestion } from "../../metamodel/owed-triggers.ts";
import { AuthorityNotice } from "../../../records/types/authority-notice.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { LegalHold } from "../../../records/types/legal-hold.record.ts";
import { LegalMatter } from "../../../records/types/legal-matter.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11204, name: "Investigate legal aspects"
// APQC PCF 8.0, element 11204, definition: "Examining regulatory and legislative frameworks. Obligate the organization to remediate any damages through compensations, fines, and any other remedial efforts necessitated to correct the situations. Analyze local environmental laws, binding international covenants, etc. in order to examine legal accuracy about the rules and procedures."
export const e11_3_4: Element = {
  id: "11.3.4", level: 3, parent: E11_3,
  pcf_id: 11204,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("examine legal accuracy about the rules", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E12_4_8,"kind":"input"},{"to":E11_2_1,"kind":"input"},{"to":E10_4_7,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E11_3_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
