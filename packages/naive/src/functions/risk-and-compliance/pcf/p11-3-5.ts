// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E11_2_1, E11_3, E11_3_1, E11_3_6, E11_4_1, E11_4_5 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_1_5, E13_4_1, E13_8_2, E13_8_3, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_2_1 } from "../../external-relationships/pcf/handles.ts";
import { E1_2_2, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { KnowledgeTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AuditFindingShowedHarm = owed("audit-finding-showed-harm", "trigger", "an event with no module yet", "an audit finding shows harm");
const IncidentShowedHarm = owed("incident-showed-harm", "trigger", "an event with no module yet", "an incident shows harm");
const PostmortemShowedHarm = owed("postmortem-showed-harm", "trigger", "an event with no module yet", "a postmortem shows harm");
const SupportCaseShowedHarm = owed("support-case-showed-harm", "trigger", "an event with no module yet", "a support case shows harm");

// APQC PCF 8.0, element 11205, name: "Investigate damage cause"
// APQC PCF 8.0, element 11205, definition: "Studying the causes of damage, which could be environmental, physical, social, etc. at country level in order to institute better policies and regulations."
// Ours, printed from the slots below, name: "Find the knowledge about why harm happened"
// Ours, printed from the slots below, definition: "Find the knowledge about why harm happened, so that what was learned about why harm happened is used by those who were not there. What was learned is stated by the corrective action record. That it is so is shown by the incident record, the postmortem record, the support case record and the audit finding record. When it applies is stated by nothing, because no record says in what other cases the same cause would do harm. Who knows it is stated by the corrective action record. Others find it through the corrective action record and the postmortem record. When it stops being true is stated by nothing, because no record says when a cause that was found no longer holds. It starts when an incident shows harm, a postmortem shows harm, a support case shows harm or an audit finding shows harm. It reads the incident, postmortem, support case and audit finding records. The risk and compliance agent performs it. It writes the corrective action record."
export const e11_3_5: Element = {
  id: "11.3.5", level: 3, parent: E11_3,
  pcf_id: 11205,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: CorrectiveAction, words: "why harm happened" }, {
    learned: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    shown_by: proposed([{ record: Incident }, { record: Postmortem }, { record: SupportCase }, { record: AuditFinding }], TEMPLATE_DRAFT),
    applies: proposed({ none: "no record says in what other cases the same cause would do harm" }, TEMPLATE_DRAFT),
    holder: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    reached: proposed([{ record: CorrectiveAction }, { record: Postmortem }], TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a cause that was found no longer holds" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CorrectiveAction, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Incident, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: AuditFinding, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IncidentShowedHarm },
    { kind: "event", ref: PostmortemShowedHarm },
    { kind: "event", ref: SupportCaseShowedHarm },
    { kind: "event", ref: AuditFindingShowedHarm },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_3_6,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E12_2_1,"kind":"input"},{"to":E11_2_1,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
