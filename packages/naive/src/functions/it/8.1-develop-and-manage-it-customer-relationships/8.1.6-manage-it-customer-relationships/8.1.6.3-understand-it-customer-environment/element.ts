import { E8_1_2_2, E8_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItLandscape, ItLandscapeComputation, RelationshipMechanismDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20644, name: "Understand IT customer environment"
// APQC PCF 8.0, element 20644, definition: "Understanding the environment of staff dependent on information technology. Assess and evaluate services and solutions used by customers to conduct daily operations, and train new employees."
// Ours, printed from the slots below, name: "Gather the information about the systems and services each group works with"
// Ours, printed from the slots below, definition: "Gather the information about the systems and services each group works with, so that anyone who may see it can rely on what is on record about the systems and services each group works with. What it says is stated by it landscape, which activity 8.1.2.2 computes and the service record. Where it comes from is stated by the connection record, the configuration item record and the service record. What it is used for is stated by the relationship mechanism decision. That it is right is shown by nothing, because no record says who checked the list against what each group really uses. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because the list is worked out again on each read and is not kept. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the it landscape and service records. It is held to the decision rights record. The IT agent performs it. It records the relationship mechanism decision."
export const e8_1_6_3: Element = {
  id: "8.1.6.3", level: 4, parent: E8_1_6,
  pcf_id: 20644,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Service, words: "the systems and services each group works with" }, {
    holds: proposed([{ computed: ItLandscapeComputation, from: E8_1_2_2 }, { record: Service }], TEMPLATE_DRAFT),
    source: proposed([{ record: Connection }, { record: ConfigurationItem }, { record: Service }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says who checked the list against what each group really uses" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the list is worked out again on each read and is not kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RelationshipMechanismDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItLandscape, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
