import { E9_6_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CardPolicyControl, Founder } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20932, name: "Order corporate credit cards"
// APQC PCF 8.0, element 20932, definition: "Obtaining credit cards for business-related expenses."
// Ours, printed from the slots below, name: "Place each order for approved company cards"
// Ours, printed from the slots below, definition: "Place each order for approved company cards, so that what was ordered of approved company cards arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the financial instrument record. What is ordered, and how much, is stated by the decision record and the financial instrument record. What it costs is stated by the spend register record. Where and by when it arrives is stated by nothing, because no record says where a card is sent or the day it is due. Its progress is stated by the financial instrument record. What happens when it is late, wrong or sent back is stated by nothing, because no record says what happens when a card does not arrive. It starts when the decision record record is written. It reads the decision record, people, connection and money account records. It is held to the card policy and decision rights records. The founder performs it. It writes the financial instrument and money account records."
export const e9_6_3_3: Element = {
  id: "9.6.3.3", level: 4, parent: E9_6_3,
  pcf_id: 20932,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: FinancialInstrument, words: "approved company cards" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    items: proposed([{ record: DecisionRecord }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    price: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    delivery: proposed({ none: "no record says where a card is sent or the day it is due" }, TEMPLATE_DRAFT),
    state: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens when a card does not arrive" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: MoneyAccount, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: DecisionRights, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
