import { E3_3_5, E3_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerMeasures, CustomerMeasuresComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 20013, name: "Select key customers/accounts"
// APQC PCF 8.0, element 20013, definition: "Choosing principal clients that are vital for the company."
// Ours, printed from the slots below, name: "Make the decision about which customers get the closest care"
// Ours, printed from the slots below, definition: "Make the decision about which customers get the closest care, so that the choice about which customers get the closest care is made once, by the one who may make it, for reasons that can be read later. The question is stated by the customer account record. What could be chosen is stated by the customer account record. The options are judged by customer measures, which process 3.3.5 computes. What is known about each option is stated by the sales order record and customer measures, which process 3.3.5 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the customer account record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the customer account, sales order and customer measures records. It is held to the decision rights record and the rule that committing and ending are a person's acts. The marketing and sales agent performs it. It writes the decision record, customer account and ranking records."
export const e3_5_2_1: Element = {
  id: "3.5.2.1", level: 4, parent: E3_5_2,
  pcf_id: 20013,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: CustomerAccount, words: "which customers get the closest care" }, {
    question: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    options: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    criteria: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5 }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SalesOrder }, { computed: CustomerMeasuresComputation, from: E3_3_5 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
