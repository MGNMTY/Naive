import { E8_1_1_2, E8_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { ItAgent, ItCustomerCapabilityComputation, ItServiceCatalogDocument, RelationshipMechanismDecision } from "../../../../shared/owed.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 20645, name: "Communicate IT capabilities"
// APQC PCF 8.0, element 20645, definition: "Conveying the goals and objectives of the IT function and how it contributes to the overall business objectives to staff and departments across the organization."
// Ours, printed from the slots below, name: "Send the communication about the help IT can give each group"
// Ours, printed from the slots below, definition: "Send the communication about the help IT can give each group, so that the people the help IT can give each group matters to know what they need to know, in time to use it. Whom it is for is stated by the service record. What it says is stated by the IT service catalog record. In whose name it is sent is stated by nothing, because no record says in whose name IT writes to the business's own people. Where and when it reaches them is stated by the relationship mechanism decision. What it changed is seen from it customer capability, which activity 8.1.1.2 computes. It goes out only once approved by the publication policy record. It starts when the relationship mechanism decision is taken. It reads the IT service catalog, relationship mechanism, service, goal and project records. It is held to the decision rights record. The IT agent performs it. It writes the artifact record."
export const e8_1_6_4: Element = {
  id: "8.1.6.4", level: 4, parent: E8_1_6,
  pcf_id: 20645,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ItServiceCatalogDocument, words: "the help IT can give each group" }, {
    audience: proposed({ record: Service }, TEMPLATE_DRAFT),
    message: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name IT writes to the business's own people" }, TEMPLATE_DRAFT),
    channel: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    effect: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Artifact, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServiceCatalogDocument, place: "inside" },
    { record: RelationshipMechanismDecision, place: "inside" },
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
