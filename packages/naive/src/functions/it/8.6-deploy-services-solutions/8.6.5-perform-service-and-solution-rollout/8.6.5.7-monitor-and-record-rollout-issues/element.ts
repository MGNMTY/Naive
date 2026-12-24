import { E8_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20865, name: "Monitor and record rollout issues"
// APQC PCF 8.0, element 20865, definition: "Track and record any issues being faced due to rollout. Define methodology of assessment for measuring and monitoring issues."
// Ours, printed from the slots below, name: "Track and record each issue with a rollout"
// Ours, printed from the slots below, definition: "Track and record each issue with a rollout, so that what has gone wrong with a rollout is put right, and does not come back. What went wrong is stated by the support case record, the service request record and the software release record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record and the incident record. What puts it right is stated by the support case record and the service request record. Who answers for it is stated by the service record. That it is over is shown by the support case record and the service request record. It starts when a release is verified. It reads the software release, support case and service request records. The IT agent performs it. It writes the software release record."
export const e8_6_5_7: Element = {
  id: "8.6.5.7", level: 4, parent: E8_6_5,
  pcf_id: 20865,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("track and record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: SoftwareRelease, words: "a rollout" }, {
    what: proposed([{ record: SupportCase }, { record: ServiceRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { record: Incident }], TEMPLATE_DRAFT),
    fix: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    closed_when: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
