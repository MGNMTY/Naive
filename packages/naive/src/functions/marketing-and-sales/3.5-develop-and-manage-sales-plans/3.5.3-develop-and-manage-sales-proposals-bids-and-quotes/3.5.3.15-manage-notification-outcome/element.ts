import { E3_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, Founder, QuotesValidityTimerMovesItToExpiredControl } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";

// APQC PCF 8.0, element 11793, name: "Manage notification outcome"
// APQC PCF 8.0, element 11793, definition: "Handling proposals depending on whether they were accepted or rejected."
// Ours, printed from the slots below, name: "Act on the information about a buyer's yes or no to a quote"
// Ours, printed from the slots below, definition: "Act on the information about a buyer's yes or no to a quote, so that anyone who may see it can rely on what is on record about a buyer's yes or no to a quote. What it says is stated by the quote record and the opportunity record. Where it comes from is stated by the quote record and the opportunity record. What it is used for is stated by the customer contract record and the opportunity record. That it is right is shown by the customer contract record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the quote record is written. It reads the quote, opportunity and customer contract records. It is held to the decision rights record and the rule that a quote past its validity date expires. The founder performs it. It writes the customer contract and opportunity records."
export const e3_5_3_15: Element = {
  id: "3.5.3.15", level: 4, parent: E3_5_3,
  pcf_id: 11793,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.57), content: proposed("act on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Quote, words: "a buyer's yes or no to a quote" }, {
    holds: proposed([{ record: Quote }, { record: Opportunity }], TEMPLATE_DRAFT),
    source: proposed([{ record: Quote }, { record: Opportunity }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: Contract }, { record: Opportunity }], TEMPLATE_DRAFT),
    correct: proposed({ record: Contract }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Contract, type: "stored", place: "inside" },
    { record: Opportunity, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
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
