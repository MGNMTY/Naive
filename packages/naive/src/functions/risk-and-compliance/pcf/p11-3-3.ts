// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_3 } from "./handles.ts";
import { E10_4_11 } from "../../assets/pcf/handles.ts";
import { E13_3_3, E13_4_3, E13_8_4, E13_8_11, E13_9_3 } from "../../capabilities/pcf/handles.ts";
import { E6_4_1 } from "../../customer-service/pcf/handles.ts";
import { E9_7_6, E9_11_9 } from "../../finance/pcf/handles.ts";
import { E8_3_3, E8_3_4, E8_3_7, E8_5_5 } from "../../it/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BudgetCeilingControl } from "../../metamodel/owed-controls.ts";
import { RemediationResourcesDecision } from "../../metamodel/owed-decisions.ts";
import { FundRemediationRequest, StaffRemediationRequest } from "../../metamodel/owed-requests.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { CorrectiveActionAccepted } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 11203, name: "Identify/dedicate resources"
// APQC PCF 8.0, element 11203, definition: "Identifying and dedicating the resources for managing remediation efforts. Discern the resources needed for remediation efforts. Dispense with resources in a sound and well-reasoned manner."
export const e11_3_3: Element = {
  id: "11.3.3", level: 3, parent: E11_3,
  pcf_id: 11203,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: RemediationResourcesDecision, type: "stored", place: "inside" },
    { record: FundRemediationRequest, type: "stored", place: "inside" },
    { record: StaffRemediationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CorrectiveAction, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: BudgetCeilingControl, source: E11 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CorrectiveActionAccepted }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E8_5_5,"kind":"mechanism"},{"to":E6_4_1,"kind":"mechanism"},{"to":E9_7_6,"kind":"mechanism"},{"to":E13_3_3,"kind":"mechanism"},{"to":E13_4_3,"kind":"mechanism"},{"to":E9_11_9,"kind":"mechanism"},{"to":E8_3_3,"kind":"mechanism"},{"to":E10_4_11,"kind":"mechanism"},{"to":E13_8_4,"kind":"mechanism"},{"to":E13_8_11,"kind":"mechanism"},{"to":E13_9_3,"kind":"mechanism"},{"to":E1_3_5,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_3_4,"kind":"mechanism"},{"to":E8_3_7,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.96),
};
