import { E6_3_3, E6_3_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PursueRecoveryDecision, RecoverCostRequest } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductRegistration } from "../../../../../records/types/product-registration.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupplierRecoveryClaim } from "../../../../../records/types/supplier-recovery-claim.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 20107, name: "Create supplier recovery claims"
// APQC PCF 8.0, element 20107, definition: "Raising a supplier recovery claim. This is based off the decision made in Receive investigation result/recommendation for corrective action [20100]."
// Ours, printed from the slots below, name: "Make the decision about claiming a cost back from a supplier"
// Ours, printed from the slots below, definition: "Make the decision about claiming a cost back from a supplier, so that the choice about claiming a cost back from a supplier is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by nothing, because no record lists what else could be done about the cost. The options are judged by the purchase order record. What is known about each option is stated by the support case record and the supplier record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to recover cost that activity 6.3.3.2 raises. It starts when a claim's investigation names a supplier as responsible. It reads the support case, supplier, purchase order, decision record, warranty claim and product registration records. It is held to the decision rights record. The founder performs it. It writes the supplier recovery claim and decision record records. It records the pursue recovery decision."
export const e6_3_3_1: Element = {
  id: "6.3.3.1", level: 4, parent: E6_3_3,
  pcf_id: 20107,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: PursueRecoveryDecision, words: "claiming a cost back from a supplier" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record lists what else could be done about the cost" }, TEMPLATE_DRAFT),
    criteria: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Supplier }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: RecoverCostRequest, raised_by: E6_3_3_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: PursueRecoveryDecision, type: "stored", place: "inside" },
    { record: SupplierRecoveryClaim, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: WarrantyClaim, place: "inside" },
    { record: ProductRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
