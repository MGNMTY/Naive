import { E3_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";

// APQC PCF 8.0, element 11781, name: "Receive Request For Proposal (RFP)/Request For Quote (RFQ)"
// APQC PCF 8.0, element 11781, definition: "Accepting procurement proposals."
// Ours, printed from the slots below, name: "Receive each request for a written proposal or quote"
// Ours, printed from the slots below, definition: "Receive each request for a written proposal or quote, so that whoever asks for a written proposal or quote gets a fair answer in time. Who asks is stated by the opportunity record. What is asked is stated by the opportunity record. What entitles them to it is stated by nothing, because a buyer needs no right to ask for a price. Who may answer it is stated by the decision rights record. By when it is answered is stated by the opportunity record. The answer, and why, is stated by the quote record. It starts when a request for a proposal arrives, a request for a quote arrives or a qualified opportunity asks for a price. It reads the opportunity record. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_3_1: Element = {
  id: "3.5.3.1", level: 4, parent: E3_5_3,
  pcf_id: 11781,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: Opportunity, words: "a written proposal or quote" }, {
    asker: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    asked: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "a buyer needs no right to ask for a price" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    answer: proposed({ record: Quote }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Opportunity, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
