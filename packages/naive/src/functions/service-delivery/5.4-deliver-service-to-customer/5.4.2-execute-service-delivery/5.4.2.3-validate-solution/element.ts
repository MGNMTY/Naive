import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { CustomerRequirement } from "../../../../../records/types/customer-requirement.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceSolution } from "../../../../../records/types/service-solution.record.ts";

// APQC PCF 8.0, element 20072, name: "Validate solution"
// APQC PCF 8.0, element 20072, definition: "Validating that the proposed solution is feasible and provides the needed services for the customer."
// Ours, printed from the slots below, name: "Make the assessment of a solution that is not built yet"
// Ours, printed from the slots below, definition: "Make the assessment of a solution that is not built yet, so that whether a solution that is not built yet is good enough is known from evidence, and something is done about it. What is looked at is stated by the service solution record. It is held against the customer requirement record. The evidence is stated by the service solution record. What was found is stated by the service solution record. Who judges is stated by nothing, because no record names who judges a solution before it is built. What is done about it is stated by the service solution record. It starts when the customer requirement record is written. It reads the service engagement, service solution and customer requirement records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement and service solution records."
export const e5_4_2_3: Element = {
  id: "5.4.2.3", level: 4, parent: E5_4_2,
  pcf_id: 20072,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ServiceEngagement, words: "a solution that is not built yet" }, {
    of: proposed({ record: ServiceSolution }, TEMPLATE_DRAFT),
    against: proposed({ record: CustomerRequirement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceSolution }, TEMPLATE_DRAFT),
    found: proposed({ record: ServiceSolution }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who judges a solution before it is built" }, TEMPLATE_DRAFT),
    next: proposed({ record: ServiceSolution }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: ServiceSolution, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceSolution, place: "inside" },
    { record: CustomerRequirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
