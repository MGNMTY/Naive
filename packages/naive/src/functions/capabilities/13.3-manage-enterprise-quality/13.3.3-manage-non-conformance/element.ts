import { E13, E13_1_5, E13_3, E13_8_11 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { IssueTemplate } from "../../../metamodel/head-nouns.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1, E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { BlamelessCausesControl, CapabilitiesAgent, CorrectiveActionRequest, EhsEventHappened, QualityPlan } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { EhsEvent } from "../../../../records/types/ehs-event.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../records/types/quality-characteristic.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const ResultFoundNonConforming = owed("result-found-non-conforming", "trigger", "an event with no module yet", "a test result is found non-conforming");
const IncidentClosed = owed("incident-closed", "trigger", "an event with no module yet", "an incident is closed");
const CustomerEscalationRaised = owed("customer-escalation-raised", "trigger", "an event with no module yet", "a customer escalation is raised");

// APQC PCF 8.0, element 17492, name: "Manage non-conformance"
// APQC PCF 8.0, element 17492, definition: "Handling any nonconformance activities or events. Assess the potential impact of nonconformity. Decide the immediate actions to take. Identify the root causes. Take corrective or preventive action. Ensure future conformance."
// Ours, printed from the slots below, name: "Handle each issue with work that fell short of the quality plan"
// Ours, printed from the slots below, definition: "Handle each issue with work that fell short of the quality plan, so that what has gone wrong with work that fell short of the quality plan is put right, and does not come back. What went wrong is stated by the postmortem record. Whom it harms, and how badly, is stated by the postmortem record. Why it happened is stated by the postmortem record. What puts it right is stated by the postmortem record. Who answers for it is stated by the postmortem record. That it is over is shown by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the quality characteristic, quality plan, process, ehs event, support case, bug and obligation records. It is held to the rule that a cause is a condition and never a person. The capabilities agent performs it. It writes the postmortem record. It raises a corrective action request."
export const e13_3_3: Element = {
  id: "13.3.3", level: 3, parent: E13_3,
  pcf_id: 17492,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Postmortem, words: "work that fell short of the quality plan" }, {
    what: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    cause: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    fix: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    owner: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Postmortem, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: EhsEvent, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: BlamelessCausesControl, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ResultFoundNonConforming },
    { kind: "event", ref: IncidentClosed },
    { kind: "event", ref: EhsEventHappened },
    { kind: "event", ref: CustomerEscalationRaised },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
