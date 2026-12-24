import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_3, E5_4_3_7 } from "../../../handles.ts";
import { ServiceDeliveryAgent, UpdateCustomerRequest } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20084, name: "Archive records and update systems"
// APQC PCF 8.0, element 20084, definition: "Completing and archiving all records associated with requested services. Update all necessary systems to reflect those changes."
// Ours, printed from the slots below, name: "Archive the information about a closed service and its customer"
// Ours, printed from the slots below, definition: "Archive the information about a closed service and its customer, so that anyone who may see it can rely on what is on record about a closed service and its customer. What it says is stated by the service engagement record and a request to update customer that activity 5.4.3.7 raises. Where it comes from is stated by the service engagement record. What it is used for is stated by the knowledge article record and the relationship record. That it is right is shown by the service engagement record. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement record. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It raises a request to update customer."
export const e5_4_3_7: Element = {
  id: "5.4.3.7", level: 4, parent: E5_4_3,
  pcf_id: 20084,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.54), content: proposed("archive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: ServiceEngagement, words: "a closed service and its customer" }, {
    holds: proposed([{ record: ServiceEngagement }, { request: UpdateCustomerRequest, raised_by: E5_4_3_7 }], TEMPLATE_DRAFT),
    source: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: KnowledgeArticle }, { record: Relationship }], TEMPLATE_DRAFT),
    correct: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: UpdateCustomerRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reflect those changes", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
