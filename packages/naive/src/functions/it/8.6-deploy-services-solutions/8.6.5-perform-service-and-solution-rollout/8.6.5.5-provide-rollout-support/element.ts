import { E8_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20863, name: "Provide rollout support"
// APQC PCF 8.0, element 20863, definition: "Establishing services for providing support to users of IT services and solutions for rollout. Define the plethora of services by which the organization assists users of technology products."
// Ours, printed from the slots below, name: "Answer each request for help during a rollout"
// Ours, printed from the slots below, definition: "Answer each request for help during a rollout, so that whoever asks for help during a rollout gets a fair answer in time. Who asks is stated by the service request record. What is asked is stated by the service request record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the service record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the service request record and the software release record. It starts when a release is verified. It reads the software release, service request and support policy records. The IT agent performs it. It writes the software release record."
export const e8_6_5_5: Element = {
  id: "8.6.5.5", level: 4, parent: E8_6_5,
  pcf_id: 20863,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "help during a rollout" }, {
    asker: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Service }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ServiceRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
