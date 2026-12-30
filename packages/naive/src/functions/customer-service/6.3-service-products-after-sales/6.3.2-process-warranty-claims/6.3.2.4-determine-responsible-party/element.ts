import { E6_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, PursueRecoveryDecision, WarrantyPolicy } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 20101, name: "Determine responsible party"
// APQC PCF 8.0, element 20101, definition: "Identifying responsible party for a claim. There is no negotiation with the supplier at this point. There can be multiple warranties applicable to the same part: a new part warranty, a new product warranty (for the product the part is installed on), and a supplier warranty from the company that last repaired the part. The information required for this decision would be the output of Receive component/part and analyze fault [19728].\""
// Ours, printed from the slots below, name: "Make the decision about who must bear the cost of a claimed fault"
// Ours, printed from the slots below, definition: "Make the decision about who must bear the cost of a claimed fault, so that the choice about who must bear the cost of a claimed fault is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by the supplier record. The options are judged by the support policy record and the warranty policy record. What is known about each option is stated by the support case record and the product record. Who may decide is stated by the decision rights record. What follows from it is stated by the support case record and the pursue recovery decision. It starts when a warranty claim arrives on a support channel. It reads the support case, product, supplier and decision record records. It is held to the support policy record. The customer service agent performs it. It writes the support case and warranty claim records."
export const e6_3_2_4: Element = {
  id: "6.3.2.4", level: 4, parent: E6_3_2,
  pcf_id: 20101,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Supplier, words: "who must bear the cost of a claimed fault" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Product }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: SupportCase }, { decision: PursueRecoveryDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SupportCase, type: "stored", place: "inside" },
    { record: WarrantyClaim, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
