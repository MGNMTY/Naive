import { E8_7_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20903, name: "Triage IT service delivery incidents"
// APQC PCF 8.0, element 20903, definition: "Sorting the incidents of IT service delivery in certain order so that the services could be delivered based on the criticality."
// Ours, printed from the slots below, name: "Make the classification of urgent and less urgent IT service failures"
// Ours, printed from the slots below, definition: "Make the classification of urgent and less urgent IT service failures, so that two people put the same urgent and less urgent IT service failures in the same group. The groups are stated by the incident record. Which group is part of which is stated by the incident record. What puts a thing in a group is stated by the support policy record. Who relies on it is stated by the team plan record. It is changed only by the decision rights record. It starts when a period ends or a support case could have run long since the last run. It reads the support case, service request, bug and support policy records. The IT agent performs it. It writes the incident record."
export const e8_7_5_9: Element = {
  id: "8.7.5.9", level: 4, parent: E8_7_5,
  pcf_id: 20903,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Incident, words: "urgent and less urgent IT service failures" }, {
    groups: proposed({ record: Incident }, TEMPLATE_DRAFT),
    order: proposed({ record: Incident }, TEMPLATE_DRAFT),
    test: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    used_by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
