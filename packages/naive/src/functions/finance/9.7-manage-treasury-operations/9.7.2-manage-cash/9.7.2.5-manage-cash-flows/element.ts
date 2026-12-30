import { E9_7_2, E9_7_2_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, MoneySummaryComputation, TreasuryPolicyControl } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10897, name: "Manage cash flows"
// APQC PCF 8.0, element 10897, definition: "Delaying the outflow of funds as long as possible, but encourage the inflow of as fast as possible."
// Ours, printed from the slots below, name: "Make the decision about when to pay and when to collect"
// Ours, printed from the slots below, definition: "Make the decision about when to pay and when to collect, so that the choice about when to pay and when to collect is made once, by the one who may make it, for reasons that can be read later. The question is stated by the decision record. What could be chosen is stated by the decision record. The options are judged by the policy record. What is known about each option is stated by the forecast record, money summary, which activity 9.7.2.1 computes, the invoice record, the obligation record and the financial instrument record. Who may decide is stated by the decision rights record. What follows from it is stated by the decision record and the payment record. It starts when the forecast record is written, the money summary record is written, the payment record is written or the financial instrument record is written. It reads the forecast, money summary, invoice, payment, obligation, financial instrument, policy and decision record records. It is held to the treasury policy and decision rights records. The founder performs it. It writes the decision record record."
export const e9_7_2_5: Element = {
  id: "9.7.2.5", level: 4, parent: E9_7_2,
  pcf_id: 10897,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Payment, words: "when to pay and when to collect" }, {
    question: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    options: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Forecast }, { computed: MoneySummaryComputation, from: E9_7_2_1 }, { record: Invoice }, { record: Obligation }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: DecisionRecord }, { record: Payment }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Policy, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9_7_2 },
    { ref: DecisionRights, source: E9_7_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
