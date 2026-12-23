import { E3_2_7, E3_2_7_4, E3_3_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerMeasures, CustomerMeasuresComputation, LoyaltyPerformanceComputation, MarketingAndSalesAgent, MoneySummaryComputation, RecordObligationRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { LoyaltyProgram } from "../../../../../records/types/loyalty-program.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 20007, name: "Define customer loyalty program"
// APQC PCF 8.0, element 20007, definition: "Devising procedures and mechanisms to retain existing customers, promote repeat business and increase the likelihood that previous customers to continue to buy products or services from the company. This may be achieved by rewarding customers for repeat business by means of gifts, discounts, redeemable \"points\", or prioritized access to new products, events or services."
// Ours, printed from the slots below, name: "Define the design of the loyalty program and its rewards"
// Ours, printed from the slots below, definition: "Define the design of the loyalty program and its rewards, so that whoever makes the loyalty program and its rewards knows what to make, and it does what it is for once made. What it must do is stated by the loyalty program record. Its parts, and how they fit, are stated by the loyalty program record. How it behaves in use is stated by the loyalty program record. What it must stay within is stated by the obligation record and money summary, which activity 9.7.2.1 computes. Why this was chosen is stated by customer measures, which activity 3.3.5.3 computes. That it works is shown by loyalty performance, which activity 3.2.7.4 computes. It is approved only by the decision rights record. It starts when repeat customers cross a line the founder set or the loyalty program's review falls due. It reads the segment, sales order, customer measures, money summary and obligation records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the loyalty program record. It raises a compliance obligation request."
export const e3_2_7_1: Element = {
  id: "3.2.7.1", level: 4, parent: E3_2_7,
  pcf_id: 20007,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: LoyaltyProgram, words: "the loyalty program and its rewards" }, {
    does: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    made_of: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    behaves: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Obligation }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    why: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_3 }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: LoyaltyProgram, type: "stored", place: "inside" },
    { record: RecordObligationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_7 },
    { ref: DecisionRights, source: E3_2_7 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
