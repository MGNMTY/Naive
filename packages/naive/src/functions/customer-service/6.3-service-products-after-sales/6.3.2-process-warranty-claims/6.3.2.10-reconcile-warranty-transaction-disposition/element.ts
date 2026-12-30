import { E6_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApproveOrRejectClaimDecision, AuthorizePaymentDecision, CustomerServiceAgent, PayClaimRequest } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 12667, name: "Reconcile warranty transaction disposition"
// APQC PCF 8.0, element 12667, definition: "Assuring that the warranty transaction has been completed."
// Ours, printed from the slots below, name: "Reconcile each transaction for warranty claims already decided"
// Ours, printed from the slots below, definition: "Reconcile each transaction for warranty claims already decided, so that the money for warranty claims already decided moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record and the authorize payment decision. What entitles it is stated by the approve or reject claim decision. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record. Where it is booked is stated by the payment record. It starts when the approve or reject claim decision is taken, the authorize payment decision is taken, the pay claim request is raised or the decision record record is written. It reads the support case, payment, approve or reject claim, authorize payment, pay claim and decision record records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case and warranty claim records."
export const e6_3_2_10: Element = {
  id: "6.3.2.10", level: 4, parent: E6_3_2,
  pcf_id: 12667,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.35), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "warranty claims already decided" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed([{ record: Payment }, { decision: AuthorizePaymentDecision }], TEMPLATE_DRAFT),
    reason: proposed({ decision: ApproveOrRejectClaimDecision }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: Payment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SupportCase, type: "stored", place: "inside" },
    { record: WarrantyClaim, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Payment, place: "inside" },
    { record: ApproveOrRejectClaimDecision, place: "inside" },
    { record: AuthorizePaymentDecision, place: "inside" },
    { record: PayClaimRequest, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
