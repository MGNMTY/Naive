import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { CustomerRequirement } from "../../../../../records/types/customer-requirement.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceSolution } from "../../../../../records/types/service-solution.record.ts";

// APQC PCF 8.0, element 20070, name: "Analyze environment and customer needs"
// APQC PCF 8.0, element 20070, definition: "Understanding the needs of the customer and providing the necessary resources to meet those requirements within the scope of the organization."
// Ours, printed from the slots below, name: "Analyze each need of the customer behind a piece of agreed work"
// Ours, printed from the slots below, definition: "Analyze each need of the customer behind a piece of agreed work, so that the business can tell which needs of the customer behind a piece of agreed work are worth meeting, and when one has been met. Who has it is stated by the customer requirement record. What is lacking is stated by the customer requirement record. Whether it is needed or wanted is stated by the customer requirement record. How often it is felt, and what it costs, is stated by the customer requirement record. How it is met today is stated by the service solution record. That it is real is shown by the customer requirement record. What would count as met is stated by the customer requirement record. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement and customer requirement records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement, customer requirement and service solution records."
export const e5_4_2_1: Element = {
  id: "5.4.2.1", level: 4, parent: E5_4_2,
  pcf_id: 20070,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.32), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: ServiceEngagement, words: "the customer behind a piece of agreed work" }, {
    who: proposed({ record: CustomerRequirement }, TEMPLATE_DRAFT),
    lack: proposed({ record: CustomerRequirement }, TEMPLATE_DRAFT),
    kind: proposed({ record: CustomerRequirement }, TEMPLATE_DRAFT),
    weight: proposed({ record: CustomerRequirement }, TEMPLATE_DRAFT),
    met_today: proposed({ record: ServiceSolution }, TEMPLATE_DRAFT),
    evidence: proposed({ record: CustomerRequirement }, TEMPLATE_DRAFT),
    met_when: proposed({ record: CustomerRequirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: CustomerRequirement, type: "stored", place: "inside" },
    { record: ServiceSolution, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: CustomerRequirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
