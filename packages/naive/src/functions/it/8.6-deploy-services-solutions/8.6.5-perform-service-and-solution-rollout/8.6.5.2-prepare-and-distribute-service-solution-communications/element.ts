import { E8_6_5, E8_6_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CommunicationsRequest, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20860, name: "Prepare and distribute service/solution communications"
// APQC PCF 8.0, element 20860, definition: "Coordinating communications regarding the changes in IT services and solutions with employees in the organization."
// Ours, printed from the slots below, name: "Send the communication about an IT change that is now in use"
// Ours, printed from the slots below, definition: "Send the communication about an IT change that is now in use, so that the people an IT change that is now in use matters to know what they need to know, in time to use it. Whom it is for is stated by the change request record and the team plan record. What it says is stated by a communications request that activity 8.6.5.2 raises. In whose name it is sent is stated by nothing, because no record says in whose name word of an IT change goes out. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the support case record and the service request record. It goes out only once approved by the publication policy record. It starts when a release is verified. It reads the change request, software release and team plan records. The IT agent performs it. It raises a communications request."
export const e8_6_5_2: Element = {
  id: "8.6.5.2", level: 4, parent: E8_6_5,
  pcf_id: 20860,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: SoftwareRelease, words: "an IT change that is now in use" }, {
    audience: proposed([{ record: ChangeRequest }, { record: TeamPlan }], TEMPLATE_DRAFT),
    message: proposed({ request: CommunicationsRequest, raised_by: E8_6_5_2 }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name word of an IT change goes out" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CommunicationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
