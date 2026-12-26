import { E3_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompensationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";

// APQC PCF 8.0, element 18948, name: "Determine corporate incentives"
// APQC PCF 8.0, element 18948, definition: "Introducing financial inducements, such as discounts, to distributors, resellers or vendors as a motivation to prioritize selling company's products or services over those of its competitors."
// Ours, printed from the slots below, name: "Set the compensation for selling the business's products first"
// Ours, printed from the slots below, definition: "Set the compensation for selling the business's products first, so that people are paid fairly and on time for selling the business's products first, in a way the business can afford. Who receives it is stated by the partner record and the channel record. What is given, and how much, is stated by the price list record. What earns it is stated by the price list record. The rule that sets it is stated by the pricing strategy decision. When it is given is stated by the price list record. It is approved only by the decision rights record. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the price list and money summary records. It is held to the pricing strategy record. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_2: Element = {
  id: "3.3.3.2", level: 4, parent: E3_3_3,
  pcf_id: 18948,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: Partner, words: "selling the business's products first" }, {
    who: proposed([{ record: Partner }, { record: Channel }], TEMPLATE_DRAFT),
    what: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    rule: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    when: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRecord, source: E3_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
