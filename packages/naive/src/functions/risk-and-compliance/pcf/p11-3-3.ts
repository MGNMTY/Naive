// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_3, E11_3_3 } from "./handles.ts";
import { E10_4_11 } from "../../assets/pcf/handles.ts";
import { E13_3_3, E13_4_3, E13_8_4, E13_8_11, E13_9_3 } from "../../capabilities/pcf/handles.ts";
import { E6_4_1 } from "../../customer-service/pcf/handles.ts";
import { E9_7_6, E9_11_9 } from "../../finance/pcf/handles.ts";
import { E8_3_3, E8_3_4, E8_3_7, E8_5_5 } from "../../it/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BudgetCeilingControl = owed("budget-ceiling", "control", "a rule the function views name, with no module yet", "budget ceiling");
const RemediationResourcesDecision = owed("remediation-resources", "decision", "a decision kind with no module yet", "remediation resources");
const FundRemediationRequest = owed("fund-remediation", "request", "a request kind with no module yet", "fund remediation");
const StaffRemediationRequest = owed("staff-remediation", "request", "a request kind with no module yet", "staff remediation");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CorrectiveActionAccepted = owed("corrective-action-accepted", "trigger", "an event with no module yet", "a corrective action is accepted");

// APQC PCF 8.0, element 11203, name: "Identify/dedicate resources"
// APQC PCF 8.0, element 11203, definition: "Identifying and dedicating the resources for managing remediation efforts. Discern the resources needed for remediation efforts. Dispense with resources in a sound and well-reasoned manner."
// Ours, printed from the slots below, name: "Set aside the resources for putting harm right"
// Ours, printed from the slots below, definition: "Set aside the resources for putting harm right, so that the work of putting harm right is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the remediation resources decision. What is there is stated by the budget record, the money summary record and the people record. When it is needed is stated by the corrective action record. Where it comes from is stated by a request to fund remediation that process 11.3.3 raises and a staff remediation request that process 11.3.3 raises. What it costs is stated by the remediation resources decision. What happens when there is not enough is stated by nothing, because no record says what gives way when a repair cannot be funded or staffed. It starts when a corrective action is accepted. It reads the corrective action, budget, money summary and people records. It is held to the decision rights and budget ceiling records. The risk and compliance agent performs it. It records the remediation resources decision. It raises a request to fund remediation and a staff remediation request."
export const e11_3_3: Element = {
  id: "11.3.3", level: 3, parent: E11_3,
  pcf_id: 11203,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("set aside", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: RemediationResourcesDecision, words: "putting harm right" }, {
    what: proposed({ decision: RemediationResourcesDecision }, TEMPLATE_DRAFT),
    have: proposed([{ record: Budget }, { record: MoneySummary }, { record: People }], TEMPLATE_DRAFT),
    when: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    from: proposed([{ request: FundRemediationRequest, raised_by: E11_3_3 }, { request: StaffRemediationRequest, raised_by: E11_3_3 }], TEMPLATE_DRAFT),
    cost: proposed({ decision: RemediationResourcesDecision }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when a repair cannot be funded or staffed" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E8_5_5,"kind":"mechanism"},{"to":E6_4_1,"kind":"mechanism"},{"to":E9_7_6,"kind":"mechanism"},{"to":E13_3_3,"kind":"mechanism"},{"to":E13_4_3,"kind":"mechanism"},{"to":E9_11_9,"kind":"mechanism"},{"to":E8_3_3,"kind":"mechanism"},{"to":E10_4_11,"kind":"mechanism"},{"to":E13_8_4,"kind":"mechanism"},{"to":E13_8_11,"kind":"mechanism"},{"to":E13_9_3,"kind":"mechanism"},{"to":E1_3_5,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_3_4,"kind":"mechanism"},{"to":E8_3_7,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.96),
};
