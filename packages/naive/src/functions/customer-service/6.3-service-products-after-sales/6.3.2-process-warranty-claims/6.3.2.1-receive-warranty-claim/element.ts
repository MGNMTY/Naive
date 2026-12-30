import { E6_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApproveOrRejectClaimDecision, CustomerServiceAgent, WarrantyPolicy } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProductRegistration } from "../../../../../records/types/product-registration.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20096, name: "Receive warranty claim"
// APQC PCF 8.0, element 20096, definition: "Receiving incoming warranty claims. Route claim to correct department. Document claim."
// Ours, printed from the slots below, name: "Receive each request for repair, replacement or money back under a warranty"
// Ours, printed from the slots below, definition: "Receive each request for repair, replacement or money back under a warranty, so that whoever asks for repair, replacement or money back under a warranty gets a fair answer in time. Who asks is stated by the support case record and the relationship record. What is asked is stated by the support case record. What entitles them to it is stated by the product registration record and the warranty policy record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the approve or reject claim decision. It starts when a warranty claim arrives on a support channel. It reads the product, product registration, relationship and decision record records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case and warranty claim records."
export const e6_3_2_1: Element = {
  id: "6.3.2.1", level: 4, parent: E6_3_2,
  pcf_id: 20096,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.49), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: SupportCase, words: "repair, replacement or money back under a warranty" }, {
    asker: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    asked: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: ProductRegistration }, { record: WarrantyPolicy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ApproveOrRejectClaimDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SupportCase, type: "stored", place: "inside" },
    { record: WarrantyClaim, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductRegistration, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
