import { E3_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";

// APQC PCF 8.0, element 20017, name: "Manage internal approvals"
// APQC PCF 8.0, element 20017, definition: "Obtaining required company-internal authorizations."
// Ours, printed from the slots below, name: "Make the decision about whether a quote may be sent"
// Ours, printed from the slots below, definition: "Make the decision about whether a quote may be sent, so that the choice about whether a quote may be sent is made once, by the one who may make it, for reasons that can be read later. The question is stated by the decision record. What could be chosen is stated by the decision record. The options are judged by the obligation record and the opportunity record. What is known about each option is stated by the decision record and the quote record. Who may decide is stated by the decision rights record. What follows from it is stated by the decision record and the contract record. It starts when the meeting record is written, the quote record is written or the opportunity record is written. It reads the decision rights, meeting, decision record, quote, opportunity and obligation records. It is held to the decision rights record. The founder performs it. It writes the contract and decision record records."
export const e3_5_3_12: Element = {
  id: "3.5.3.12", level: 4, parent: E3_5_3,
  pcf_id: 20017,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Quote, words: "whether a quote may be sent" }, {
    question: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    options: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Obligation }, { record: Opportunity }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: DecisionRecord }, { record: Quote }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: DecisionRecord }, { record: Contract }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Contract, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRights, place: "inside" },
    { record: Meeting, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
