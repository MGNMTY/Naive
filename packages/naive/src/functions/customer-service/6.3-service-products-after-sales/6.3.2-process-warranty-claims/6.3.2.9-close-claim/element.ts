import { E6_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApproveOrRejectClaimDecision, AuthorizePaymentDecision, Founder, WarrantyPolicy } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 20105, name: "Close claim"
// APQC PCF 8.0, element 20105, definition: "Archiving and closing the warranty claim after a final decision has been made to either approve or reject."
// Ours, printed from the slots below, name: "Close each request for warranty cover that has had its final answer"
// Ours, printed from the slots below, definition: "Close each request for warranty cover that has had its final answer, so that whoever asks for warranty cover that has had its final answer gets a fair answer in time. Who asks is stated by the support case record. What is asked is stated by the support case record. What entitles them to it is stated by the support policy record and the warranty policy record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the approve or reject claim decision and the authorize payment decision. It starts when the approve or reject claim decision is taken, the authorize payment decision is taken or the decision record record is written. It reads the support case, approve or reject claim, authorize payment and decision record records. It is held to the support policy and decision rights records. The founder performs it. It writes the support case and warranty claim records."
export const e6_3_2_9: Element = {
  id: "6.3.2.9", level: 4, parent: E6_3_2,
  pcf_id: 20105,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.45), content: proposed("close", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: SupportCase, words: "warranty cover that has had its final answer" }, {
    asker: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    asked: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed([{ decision: ApproveOrRejectClaimDecision }, { decision: AuthorizePaymentDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SupportCase, type: "stored", place: "inside" },
    { record: WarrantyClaim, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ApproveOrRejectClaimDecision, place: "inside" },
    { record: AuthorizePaymentDecision, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
