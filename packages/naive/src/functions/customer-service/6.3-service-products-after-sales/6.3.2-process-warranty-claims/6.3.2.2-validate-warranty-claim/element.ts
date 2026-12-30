import { E6_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, WarrantyPolicy } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProductRegistration } from "../../../../../records/types/product-registration.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 12671, name: "Validate warranty claim"
// APQC PCF 8.0, element 12671, definition: "Ensuring that the claim falls within the parameters of the warranty in question. After validation is made, the claim must be investigated."
// Ours, printed from the slots below, name: "Make the assessment of a customer's right to claim under a warranty"
// Ours, printed from the slots below, definition: "Make the assessment of a customer's right to claim under a warranty, so that whether a customer's right to claim under a warranty is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record. It is held against the support policy record, the warranty policy record and the obligation record. The evidence is stated by the sales order record, the product registration record and the product record. What was found is stated by the support case record. Who judges is stated by nothing, because code holds the claim against the terms and nobody judges at this step. What is done about it is stated by the support case record. It starts when a warranty claim arrives on a support channel. It reads the support case, support policy, product, sales order, product registration, obligation and decision record records. It is held to the support policy record. The customer service agent performs it. It writes the support case and warranty claim records."
export const e6_3_2_2: Element = {
  id: "6.3.2.2", level: 4, parent: E6_3_2,
  pcf_id: 12671,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportCase, words: "a customer's right to claim under a warranty" }, {
    of: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    against: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SalesOrder }, { record: ProductRegistration }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    by: proposed({ none: "code holds the claim against the terms and nobody judges at this step" }, TEMPLATE_DRAFT),
    next: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SupportCase, type: "stored", place: "inside" },
    { record: WarrantyClaim, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: ProductRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
