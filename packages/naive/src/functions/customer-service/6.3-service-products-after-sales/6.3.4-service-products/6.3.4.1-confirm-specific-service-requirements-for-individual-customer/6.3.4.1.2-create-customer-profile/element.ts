import { E6_3_4_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CustomerServiceAgent, ServiceScheduleDocument } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10325, name: "Create customer profile"
// APQC PCF 8.0, element 10325, definition: "Documenting the individual customer service requirements solicited, along with personal information of the customers, in order to generate customized profiles that hasten the delivery process."
// Ours, printed from the slots below, name: "Write the information about a customer and the service they need"
// Ours, printed from the slots below, definition: "Write the information about a customer and the service they need, so that anyone who may see it can rely on what is on record about a customer and the service they need. What it says is stated by the support case record. Where it comes from is stated by the support case record and the relationship record. What it is used for is stated by the support case record and the service schedule record. That it is right is shown by the relationship record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when a customer asks for service on a product. It reads the support case and relationship records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_4_1_2: Element = {
  id: "6.3.4.1.2", level: 5, parent: E6_3_4_1,
  pcf_id: 10325,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "a customer and the service they need" }, {
    holds: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    source: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: SupportCase }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("generate customized profiles that hasten the delivery process", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
