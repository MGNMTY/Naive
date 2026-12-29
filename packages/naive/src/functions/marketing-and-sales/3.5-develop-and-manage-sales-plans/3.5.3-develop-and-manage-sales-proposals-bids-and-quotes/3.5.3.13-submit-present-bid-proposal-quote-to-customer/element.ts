import { E3_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ProposalDocument, QuotesValidityTimerMovesItToExpiredControl } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";

// APQC PCF 8.0, element 11790, name: "Submit/present bid/proposal/quote to customer"
// APQC PCF 8.0, element 11790, definition: "Delivering the proposal to the potential client."
// Ours, printed from the slots below, name: "Send the communication about an approved proposal and its price"
// Ours, printed from the slots below, definition: "Send the communication about an approved proposal and its price, so that the people an approved proposal and its price matters to know what they need to know, in time to use it. Whom it is for is stated by the opportunity record and the quote record. What it says is stated by the proposal record and the quote record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the quote record and the opportunity record. It goes out only once approved by the decision record and the decision rights record. It starts when the decision record record is written, the opportunity record is written or the contract record is written. It reads the quote, decision record, opportunity and contract records. It is held to the decision rights record and the rule that a quote past its validity date expires. The founder performs it. It writes the quote record. It compiles proposal."
export const e3_5_3_13: Element = {
  id: "3.5.3.13", level: 4, parent: E3_5_3,
  pcf_id: 11790,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Quote, words: "an approved proposal and its price" }, {
    audience: proposed([{ record: Opportunity }, { record: Quote }], TEMPLATE_DRAFT),
    message: proposed([{ record: ProposalDocument }, { record: Quote }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Quote }, { record: Opportunity }], TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRecord }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Quote, type: "stored", place: "inside" },
    { record: ProposalDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E3_5_3 },
    { ref: QuotesValidityTimerMovesItToExpiredControl, source: E3_5_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
