import { E6_3_3, E6_3_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, PursueRecoveryDecision, RecoverCostRequest } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Recall } from "../../../../../records/types/recall.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupplierRecoveryClaim } from "../../../../../records/types/supplier-recovery-claim.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20108, name: "Negotiate recoveries with suppliers"
// APQC PCF 8.0, element 20108, definition: "Arranging the returns of recalled products to suppliers."
// Ours, printed from the slots below, name: "Negotiate the agreement on what a supplier pays back or takes back"
// Ours, printed from the slots below, definition: "Negotiate the agreement on what a supplier pays back or takes back, so that each side knows what it promised about what a supplier pays back or takes back, and can hold the other to it. Who is bound is stated by the supplier record and the purchase order record. What each side must do is stated by a request to recover cost that activity 6.3.3.2 raises. It binds the business only once signed by the decision rights record. When it starts and ends is stated by nothing, because no record gives the settlement a start or an end. Whether it is kept is seen from the payment record. What follows when it is not kept is stated by nothing, because nothing says what follows when a supplier does not pay. It starts when the pursue recovery decision is taken or the decision record record is written. It reads the pursue recovery, support case, supplier, purchase order, recall, decision record and supplier recovery claim records. It is held to the decision rights record. The customer service agent performs it. It writes the supplier recovery claim and request records. It raises a request to recover cost."
export const e6_3_3_2: Element = {
  id: "6.3.3.2", level: 4, parent: E6_3_3,
  pcf_id: 20108,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: Supplier, words: "what a supplier pays back or takes back" }, {
    parties: proposed([{ record: Supplier }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    promises: proposed({ request: RecoverCostRequest, raised_by: E6_3_3_2 }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ none: "no record gives the settlement a start or an end" }, TEMPLATE_DRAFT),
    kept: proposed({ record: Payment }, TEMPLATE_DRAFT),
    broken: proposed({ none: "nothing says what follows when a supplier does not pay" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: RecoverCostRequest, type: "stored", place: "inside" },
    { record: SupplierRecoveryClaim, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PursueRecoveryDecision, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Recall, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: SupplierRecoveryClaim, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
