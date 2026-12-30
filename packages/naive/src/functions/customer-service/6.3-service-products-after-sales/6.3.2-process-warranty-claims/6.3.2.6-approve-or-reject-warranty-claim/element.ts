import { E6_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApproveOrRejectClaimDecision, AuthorizePaymentDecision, Founder, WarrantyPolicy } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 12668, name: "Approve or reject warranty claim"
// APQC PCF 8.0, element 12668, definition: "Following Defining issue [20098], an approval or rejection with be made against the warranty claim. If it is deemed that the claim falls within the warranty parameters, the claim will be approved. If the claim is deemed to fall outside warranty parameters, the claim with be rejected."
// Ours, printed from the slots below, name: "Make the decision about accepting or turning down a warranty claim"
// Ours, printed from the slots below, definition: "Make the decision about accepting or turning down a warranty claim, so that the choice about accepting or turning down a warranty claim is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by the support policy record. The options are judged by the support policy record, the warranty policy record and the obligation record. What is known about each option is stated by the support case record. Who may decide is stated by the decision rights record. What follows from it is stated by the approve or reject claim decision and the authorize payment decision. It starts when the support case record is written. It reads the support case, support policy, obligation and sales order records. It is held to the support policy and decision rights records. The founder performs it. It writes the decision record record. It records the approve or reject claim decision."
export const e6_3_2_6: Element = {
  id: "6.3.2.6", level: 4, parent: E6_3_2,
  pcf_id: 12668,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ApproveOrRejectClaimDecision, words: "accepting or turning down a warranty claim" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ApproveOrRejectClaimDecision }, { decision: AuthorizePaymentDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ApproveOrRejectClaimDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_3_2 },
    { ref: DecisionRights, source: E6_3_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: proposed(["it is deemed that the claim falls within the warranty parameters","the claim is deemed to fall outside warranty parameters"], DEFINITION_CUE, 0.75, ["grounded"]),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
