// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PlanTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RemediationPolicyControl = owed("remediation-policy", "control", "a rule the function views name, with no module yet", "remediation policy");
const RemediationResourcesDecision = owed("remediation-resources", "decision", "a decision kind with no module yet", "remediation resources");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AuditFindingRecorded = owed("audit-finding-recorded", "trigger", "an event with no module yet", "an audit finding is recorded");
const ControlTestFailed = owed("control-test-failed", "trigger", "an event with no module yet", "a control test fails");
const DamageCauseFound = owed("damage-cause-found", "trigger", "an event with no module yet", "the cause of damage is found");
const IncidentOpenedRemediation = owed("incident-opened-remediation", "trigger", "an event with no module yet", "an incident opens a remediation");

// APQC PCF 8.0, element 11201, name: "Create remediation plans"
// APQC PCF 8.0, element 11201, definition: "Creating plans for remediation efforts. Make a plan to address a case of environmental adulteration. Identify and treat the adulteration so that the area will become operational again."
// Ours, printed from the slots below, name: "Write the plan for putting harm right"
// Ours, printed from the slots below, definition: "Write the plan for putting harm right, so that those who work on putting harm right reach one result by a date, and each knows their part. The result it is meant to reach is stated by the corrective action record and the audit finding record. The work that gets there is stated by the corrective action record. Who does each part is stated by the corrective action record. By when each part is done is stated by the corrective action record. The money and hours it may use are stated by the remediation resources decision. What it takes for granted is stated by nothing, because the corrective action record does not say what the plan takes for granted. Whether it is on course is seen from the corrective action record. It is approved only by the decision rights record. It starts when an audit finding is recorded, a control test fails, an incident opens a remediation or the cause of damage is found. It reads the audit finding, risk and obligation records. It is held to the remediation policy and decision rights records. The risk and compliance agent performs it. It writes the corrective action record."
export const e11_3_1: Element = {
  id: "11.3.1", level: 3, parent: E11_3,
  pcf_id: 11201,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: CorrectiveAction, words: "putting harm right" }, {
    result: proposed([{ record: CorrectiveAction }, { record: AuditFinding }], TEMPLATE_DRAFT),
    work: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    who: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    dates: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    cost: proposed({ decision: RemediationResourcesDecision }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the corrective action record does not say what the plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CorrectiveAction, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: AuditFinding, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: RemediationPolicyControl, source: E11 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AuditFindingRecorded },
    { kind: "event", ref: ControlTestFailed },
    { kind: "event", ref: IncidentOpenedRemediation },
    { kind: "event", ref: DamageCauseFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
