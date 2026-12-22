// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_1_2, E11_1_3, E11_3_1, E11_4, E11_4_1, E11_4_2 } from "./handles.ts";
import { E13_4_1 } from "../../capabilities/pcf/handles.ts";
import { E9_8_1 } from "../../finance/pcf/handles.ts";
import { E8_3_1, E8_3_2, E8_3_4, E8_3_7 } from "../../it/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FunctionControlSetDocument } from "../../metamodel/owed-documents.ts";
import { AdoptControlSetRequest } from "../../metamodel/owed-requests.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { ContinuityPlanChanged, ControlChanged, LegalHoldChanged, ObligationChanged, PolicyChanged, PolicyExceptionChanged, RiskChanged } from "../../metamodel/owed-triggers.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { LegalHold } from "../../../records/types/legal-hold.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16471, name: "Share knowledge of specific risks across other parts of the organization"
// APQC PCF 8.0, element 16471, definition: "Sharing information about risks and resilience strategies of business operations across the organization so that prospective risks can be avoided."
export const e11_4_5: Element = {
  id: "11.4.5", level: 3, parent: E11_4,
  pcf_id: 16471,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("share", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_2_7,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E8_3_2,"kind":"input"},{"to":E8_3_4,"kind":"input"},{"to":E9_8_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E11_4_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E8_3_7,"kind":"input"},{"to":E11_1_3,"kind":"input"},{"to":E11_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
