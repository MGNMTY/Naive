import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_1 } from "../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20063, name: "Review customer business objectives"
// APQC PCF 8.0, element 20063, definition: "Aligning the customer business objectives with the agreed service delivery solution."
// Ours, printed from the slots below, name: "Review each goal for the customer's own business"
// Ours, printed from the slots below, definition: "Review each goal for the customer's own business, so that everyone working on the customer's own business can tell what is meant to become true, and whether it has. What is true once it is met is stated by the service engagement record. The figure that shows it is stated by nothing, because a service engagement holds what the customer wants to reach and no figure for it. The date it is meant for is stated by nothing, because no record holds the date the customer means to reach it by. Who answers for it is stated by nothing, because no record names who answers for it on the customer's side. The larger goal it serves is stated by nothing, because no record holds the wider goals of a customer's business. It is set, and changed, by nothing, because the customer sets its own goals and no record names who does. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and relationship records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_4: Element = {
  id: "5.4.1.4", level: 4, parent: E5_4_1,
  pcf_id: 20063,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: Relationship, words: "the customer's own business" }, {
    true_when: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    measure: proposed({ none: "a service engagement holds what the customer wants to reach and no figure for it" }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record holds the date the customer means to reach it by" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for it on the customer's side" }, TEMPLATE_DRAFT),
    serves: proposed({ none: "no record holds the wider goals of a customer's business" }, TEMPLATE_DRAFT),
    settled_by: proposed({ none: "the customer sets its own goals and no record names who does" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
