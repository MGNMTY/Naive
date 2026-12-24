import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_4, E2_3_4_5 } from "../../../handles.ts";
import { CommunicateWarrantyRequest, ProductsAgent, WarrantyPolicy } from "../../../../shared/owed.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 12673, name: "Communicate warranty policies and offerings"
// APQC PCF 8.0, element 12673, definition: "Communicating rules and updates via training manuals for new products and training resources."
// Ours, printed from the slots below, name: "Send out the communication about a product's warranty"
// Ours, printed from the slots below, definition: "Send out the communication about a product's warranty, so that the people a product's warranty matters to know what they need to know, in time to use it. Whom it is for is stated by the customer record. What it says is stated by the warranty policy record and a request to communicate warranty that activity 2.3.4.5 raises. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the support case record. It goes out only once approved by the publication policy record. It starts when the warranty policy record is written. It reads the warranty policy, marketing message and support policy records. It is held to the publication policy record. The products agent performs it. It raises a request to communicate warranty."
export const e2_3_4_5: Element = {
  id: "2.3.4.5", level: 4, parent: E2_3_4,
  pcf_id: 12673,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("send out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: WarrantyPolicy, words: "a product's warranty" }, {
    audience: proposed({ record: Customer }, TEMPLATE_DRAFT),
    message: proposed([{ record: WarrantyPolicy }, { request: CommunicateWarrantyRequest, raised_by: E2_3_4_5 }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CommunicateWarrantyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E2_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
