import { E9_6_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CardPolicyControl, CardRequestDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20931, name: "Process corporate credit card requests"
// APQC PCF 8.0, element 20931, definition: "Handling applications credit card applications for business expenses."
// Ours, printed from the slots below, name: "Answer each request for a company card"
// Ours, printed from the slots below, definition: "Answer each request for a company card, so that whoever asks for a company card gets a fair answer in time. Who asks is stated by the card request decision. What is asked is stated by the card request decision. What entitles them to it is stated by the policy record. Who may answer it is stated by the decision rights record and the delegation record. By when it is answered is stated by nothing, because no record sets how soon a card request is answered. The answer, and why, is stated by the card request decision. It starts when the policy record is written. It reads the people, policy, spend register and financial instrument records. It is held to the card policy, delegation and decision rights records. The founder performs it. It writes the decision record record."
export const e9_6_3_2: Element = {
  id: "9.6.3.2", level: 4, parent: E9_6_3,
  pcf_id: 20931,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FinancialInstrument, words: "a company card" }, {
    asker: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
    asked: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answered_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets how soon a card request is answered" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Policy, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: Delegation, source: E9_6_3 },
    { ref: DecisionRights, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
