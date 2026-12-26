import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_3 } from "../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 20080, name: "Confirm delivery according to contract terms"
// APQC PCF 8.0, element 20080, definition: "Confirming that the organization has satisfied all terms of the delivery contract set forth in collaboration between the organization and customer."
// Ours, printed from the slots below, name: "Make the assessment of the work delivered under a customer's contract"
// Ours, printed from the slots below, definition: "Make the assessment of the work delivered under a customer's contract, so that whether the work delivered under a customer's contract is good enough is known from evidence, and something is done about it. What is looked at is stated by the service engagement record. It is held against the customer contract record. The evidence is stated by the service engagement record. What was found is stated by the service engagement record. Who judges is stated by nothing, because code holds the work against the terms and no record names a person who judges it. What is done about it is stated by the service engagement record. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement and customer contract records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_3_3: Element = {
  id: "5.4.3.3", level: 4, parent: E5_4_3,
  pcf_id: 20080,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Contract, words: "the work delivered under a customer's contract" }, {
    of: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    against: proposed({ record: Contract }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    found: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    by: proposed({ none: "code holds the work against the terms and no record names a person who judges it" }, TEMPLATE_DRAFT),
    next: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
