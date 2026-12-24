import { E9_6_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AccessRight } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CardPolicyControl, CardRequestDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20935, name: "Cancel/Deactivate credit card"
// APQC PCF 8.0, element 20935, definition: "Blocking an existing credit card to disable all future transactions."
// Ours, printed from the slots below, name: "Withdraw the access rights to a company card"
// Ours, printed from the slots below, definition: "Withdraw the access rights to a company card, so that only those who need a company card can reach it, and only while they need it. Who holds it is stated by the card request decision. What they may do is stated by the financial instrument record and the policy record. What they need it for is stated by the card request decision. They prove who they are by nothing, because the business stores no card number, so no record shows who is using a card. It is granted only by the decision rights record. When it ends is stated by the financial instrument record. It starts when a person asks for a card or a card statement closes. It reads the financial instrument and money account records. It is held to the card policy and decision rights records. The founder performs it. It writes the financial instrument and money account records."
export const e9_6_3_6: Element = {
  id: "9.6.3.6", level: 4, parent: E9_6_3,
  pcf_id: 20935,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.5), content: proposed("withdraw", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AccessRight, { of: FinancialInstrument, words: "a company card" }, {
    who: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
    may: proposed([{ record: FinancialInstrument }, { record: Policy }], TEMPLATE_DRAFT),
    because: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
    proved: proposed({ none: "the business stores no card number, so no record shows who is using a card" }, TEMPLATE_DRAFT),
    granted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    ends: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: MoneyAccount, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: DecisionRights, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to disable all future transactions", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
