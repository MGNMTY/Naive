import { E6_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApproveOrRejectClaimDecision, AuthorizePaymentDecision, Founder, PayClaimRequest } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 20104, name: "Authorize payment"
// APQC PCF 8.0, element 20104, definition: "Allowing for a payment to be made to the claimant."
// Ours, printed from the slots below, name: "Approve each transaction for an accepted warranty claim"
// Ours, printed from the slots below, definition: "Approve each transaction for an accepted warranty claim, so that the money for an accepted warranty claim moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the support case record and the payment record. How much is stated by the authorize payment decision. What entitles it is stated by the approve or reject claim decision. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record. Where it is booked is stated by the payment record. It starts when the support case record is written, the approve or reject claim decision is taken, the decision record record is written or the warranty claim record is written. It reads the support case, approve or reject claim, support policy, decision record and warranty claim records. It is held to the support policy and decision rights records. The founder performs it. It writes the request record. It records the authorize payment decision. It raises a request to pay claim."
export const e6_3_2_8: Element = {
  id: "6.3.2.8", level: 4, parent: E6_3_2,
  pcf_id: 20104,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("approve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: AuthorizePaymentDecision, words: "an accepted warranty claim" }, {
    parties: proposed([{ record: SupportCase }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed({ decision: AuthorizePaymentDecision }, TEMPLATE_DRAFT),
    reason: proposed({ decision: ApproveOrRejectClaimDecision }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: Payment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AuthorizePaymentDecision, type: "stored", place: "inside" },
    { record: PayClaimRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ApproveOrRejectClaimDecision, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: WarrantyClaim, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_3_2 },
    { ref: DecisionRights, source: E6_3_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
