import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E5_4_1_6 } from "../../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { ServiceEngagement } from "../../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 20066, name: "Establish people objectives"
// APQC PCF 8.0, element 20066, definition: "Providing the workforce with a plan of action and goals necessary to provide a service. Make sure that those objectives are met."
// Ours, printed from the slots below, name: "Set each goal for each person's part in a customer's service"
// Ours, printed from the slots below, definition: "Set each goal for each person's part in a customer's service, so that everyone working on each person's part in a customer's service can tell what is meant to become true, and whether it has. What is true once it is met is stated by the service engagement record. The figure that shows it is stated by the service engagement record. The date it is meant for is stated by the service engagement record. Who answers for it is stated by the service engagement record. The larger goal it serves is stated by the service engagement record. It is set, and changed, only by the decision rights record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and people records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_6_1: Element = {
  id: "5.4.1.6.1", level: 5, parent: E5_4_1_6,
  pcf_id: 20066,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: ServiceEngagement, words: "each person's part in a customer's service" }, {
    true_when: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    measure: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    due: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    serves: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
