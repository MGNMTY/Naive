// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_3 } from "./handles.ts";
import { E10_1_4, E10_3_2, E10_3_3, E10_4_7, E10_4_8, E10_4_11 } from "../../assets/pcf/handles.ts";
import { E9_7_6, E9_11_9 } from "../../finance/pcf/handles.ts";
import { E8_5_5 } from "../../it/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_3_4, E4_4_3 } from "../../supply-chain/pcf/handles.ts";
import { NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PolicyChangeDecision } from "../../metamodel/owed-decisions.ts";
import { AmendAFunctionsPolicyRequest } from "../../metamodel/owed-requests.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { CorrectiveActionFoundRuleWrongOrMissing, PolicyExceptionAsked } from "../../metamodel/owed-triggers.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11206, name: "Amend or create policy"
// APQC PCF 8.0, element 11206, definition: "Crafting a new framework of policies and procedures for deploying remediation efforts, or change existing policies and procedures. Adapt the policy structure to the context of the apposite national and international regulatory frameworks."
export const e11_3_6: Element = {
  id: "11.3.6", level: 3, parent: E11_3,
  pcf_id: 11206,
  verb: { generic: hole("not derived yet"), content: proposed("amend", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E4_3_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E9_7_6,"kind":"control"},{"to":E9_11_9,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_3_2,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E10_4_7,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E4_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};
