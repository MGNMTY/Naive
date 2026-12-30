import { E9_2_1_3, E9_2_3_4, E9_7_5, E9_7_5_4_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FinancialPosition } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CreditScoreComputation, Exposure, ExposureComputation, FinanceAgent, HedgingPolicyControl, ReceivablesComputation } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 11211, name: "Manage exposure risk"
// APQC PCF 8.0, element 11211, definition: "Taking care of exposure risks. Maintain financial investments in particular investments or a portfolios that could be risky for the organization."
// Ours, printed from the slots below, name: "Manage the financial position in money customers owe on credit"
// Ours, printed from the slots below, definition: "Manage the financial position in money customers owe on credit, so that the business can pay what it owes, and is not surprised by a move in money customers owe on credit. How much is held or owed is stated by exposure, which task 9.7.5.4.1 computes and receivables, which activity 9.2.3.4 computes. When it falls due is stated by the invoice record. With whom is stated by the invoice record. What could change its worth is stated by the payment record and credit score, which activity 9.2.1.3 computes. The limit it stays within is stated by the contract record and the decision record. What is done to hold it there is stated by the decision record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the invoice, payment, contract and decision record records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4: Element = {
  id: "9.7.5.4", level: 4, parent: E9_7_5,
  pcf_id: 11211,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.61), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: Exposure, words: "money customers owe on credit" }, {
    amount: proposed([{ computed: ExposureComputation, from: E9_7_5_4_1 }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    date: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    with: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    moves: proposed([{ record: Payment }, { computed: CreditScoreComputation, from: E9_2_1_3 }], TEMPLATE_DRAFT),
    limit: proposed([{ record: Contract }, { record: DecisionRecord }], TEMPLATE_DRAFT),
    answer: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Contract, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
