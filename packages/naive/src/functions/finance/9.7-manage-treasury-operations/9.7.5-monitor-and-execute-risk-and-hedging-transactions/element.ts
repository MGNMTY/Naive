import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9, E9_10_4, E9_3_2, E9_3_4, E9_7, E9_7_5_2_2, E9_7_5_3_2, E9_7_5_4_1 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { FinancialPosition } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CurrencyExposure, Exposure, ExposureComputation, FinanceAgent, HedgeReportDocument, HedgingPolicyControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { HedgeDesignation } from "../../../../records/types/hedge-designation.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const ExposureLineCrossed = owed("exposure-line-crossed", "trigger", "an event with no module yet", "exposure crosses the hedging policy's line");
const HedgeMatured = owed("hedge-matured", "trigger", "a schedule with no module yet", "a hedge matures");

// APQC PCF 8.0, element 11208, name: "Monitor and execute risk and hedging transactions"
// APQC PCF 8.0, element 11208, definition: "Performing transactions that limit investment risk with the help of derivatives, such as options and futures contracts. Manage interest rates, foreign exchange, and exposure risks. Develop and execute hedging transactions. Evaluate and refine hedging positions. Produce hedge accounting transactions and reports. Monitor credit."
// Ours, printed from the slots below, name: "Manage the financial position in interest rates, currencies and customer credit"
// Ours, printed from the slots below, definition: "Manage the financial position in interest rates, currencies and customer credit, so that the business can pay what it owes, and is not surprised by a move in interest rates, currencies and customer credit. How much is held or owed is stated by exposure, which task 9.7.5.2.2 computes, exposure, which task 9.7.5.3.2 computes and exposure, which task 9.7.5.4.1 computes. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the exchange rate record, the forecast record and the risk record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the financial instrument record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the financial instrument, exchange rate, currency exposure, forecast, risk, journal entry, ledger account, invoice, payment, contract and decision record records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the financial instrument, policy, journal entry and hedge designation records. It computes exposure. It compiles hedge report."
export const e9_7_5: Element = {
  id: "9.7.5", level: 3, parent: E9_7,
  pcf_id: 11208,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.41), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: Exposure, words: "interest rates, currencies and customer credit" }, {
    amount: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }, { computed: ExposureComputation, from: E9_7_5_4_1 }], TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed([{ record: ExchangeRate }, { record: Forecast }, { record: Risk }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: Exposure, type: "computed", place: "inside", by: ExposureComputation },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: HedgeReportDocument, type: "compiled", place: "inside" },
    { record: HedgeDesignation, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: CurrencyExposure, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Risk, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Contract, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ExposureLineCrossed },
    { kind: "schedule", ref: HedgeMatured },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_10_4,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
