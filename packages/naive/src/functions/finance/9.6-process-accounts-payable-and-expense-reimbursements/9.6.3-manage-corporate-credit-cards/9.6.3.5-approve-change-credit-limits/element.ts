import { E9_6_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CardPolicyControl, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { ExpenseClaim } from "../../../../../records/types/expense-claim.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20934, name: "Approve/Change credit limits"
// APQC PCF 8.0, element 20934, definition: "Authorizing changes to the available credit advances."
// Ours, printed from the slots below, name: "Make the decision about raising or lowering what one company card may spend"
// Ours, printed from the slots below, definition: "Make the decision about raising or lowering what one company card may spend, so that the choice about raising or lowering what one company card may spend is made once, by the one who may make it, for reasons that can be read later. The question is stated by the financial instrument record. What could be chosen is stated by the policy record. The options are judged by the policy record. What is known about each option is stated by the expense claim record and the people record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the financial instrument record. It starts when the expense claim record is written. It reads the financial instrument, people and expense claim records. It is held to the card policy and delegation records. The founder performs it. It writes the financial instrument record."
export const e9_6_3_5: Element = {
  id: "9.6.3.5", level: 4, parent: E9_6_3,
  pcf_id: 20934,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: FinancialInstrument, words: "raising or lowering what one company card may spend" }, {
    question: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    options: proposed({ record: Policy }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ExpenseClaim }, { record: People }], TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: People, place: "inside" },
    { record: ExpenseClaim, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: Delegation, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
