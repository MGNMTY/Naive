// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_2_1_3, E9_2_3_4, E9_3_2, E9_3_2_8, E9_3_4, E9_7, E9_7_5, E9_7_5_2, E9_7_5_2_2, E9_7_5_2_3, E9_7_5_3, E9_7_5_3_2, E9_7_5_3_3, E9_7_5_3_5, E9_7_5_4, E9_7_5_4_1, E9_7_5_4_2, E9_7_5_4_3, E9_7_5_4_4, E9_7_5_5, E9_10_3, E9_10_4 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, AssessmentTemplate, DecisionTemplate, FinancialPosition, ForecastTemplate, InformationTemplate, InvestmentPortfolio, IssueTemplate, LedgerAccountTemplate, PerformanceTemplate, ReportTemplate, RequirementTemplate, RiskTemplate, StrategyTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CreditScoreComputation = owed("credit-score", "computation", "a computation with no module yet");
const CurrencyExposureComputation = owed("currency-exposure", "computation", "a computation with no module yet");
const ExposureComputation = owed("exposure", "computation", "a computation with no module yet");
const ReceivablesComputation = owed("receivables", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const HedgingPolicyControl = owed("hedging-policy", "control", "a rule the function views name, with no module yet", "hedging policy");
const CreditDecision = owed("credit", "decision", "a decision kind with no module yet", "credit");
const HedgeCurrencyDecision = owed("hedge-currency", "decision", "a decision kind with no module yet", "whether to hedge a currency");
const HedgeReportDocument = owed("hedge-report", "document-kind", "a document kind with no module yet", "hedge report");
const CurrencyExposure = owed("currency-exposure", "record-type", "a derived record type with no module yet");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const Exposure = owed("exposure", "record-type", "a derived record type with no module yet");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CreditReviewDue = owed("credit-review-due", "trigger", "a schedule with no module yet", "a scheduled credit review falls due");
const ExposureLineCrossed = owed("exposure-line-crossed", "trigger", "an event with no module yet", "exposure crosses the hedging policy's line");
const HedgeMatured = owed("hedge-matured", "trigger", "a schedule with no module yet", "a hedge matures");

// APQC PCF 8.0, element 11208, name: "Monitor and execute risk and hedging transactions"
// APQC PCF 8.0, element 11208, definition: "Performing transactions that limit investment risk with the help of derivatives, such as options and futures contracts. Manage interest rates, foreign exchange, and exposure risks. Develop and execute hedging transactions. Evaluate and refine hedging positions. Produce hedge accounting transactions and reports. Monitor credit."
// Ours, printed from the slots below, name: "Manage the financial position in interest rates, currencies and customer credit"
// Ours, printed from the slots below, definition: "Manage the financial position in interest rates, currencies and customer credit, so that the business can pay what it owes, and is not surprised by a move in interest rates, currencies and customer credit. How much is held or owed is stated by exposure, which task 9.7.5.2.2 computes, exposure, which task 9.7.5.3.2 computes and exposure, which task 9.7.5.4.1 computes. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the exchange rate record, the forecast record and the risk record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the financial instrument record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the financial instrument, exchange rate, currency exposure, forecast and risk records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the financial instrument, policy and journal entry records. It computes exposure. It compiles hedge report."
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
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: CurrencyExposure, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Risk, place: "inside" },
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

// APQC PCF 8.0, element 12974, name: "Develop risk management/hedging strategy"
// APQC PCF 8.0, element 12974, definition: "Taking an investment position to offset exposure to certain risks. This may include purchasing opposite of the organization's position in the marketplace, using derivatives transactions, or futures contracts."
// Ours, printed from the slots below, name: "Set the strategy for protecting the business when rates and currencies move"
// Ours, printed from the slots below, definition: "Set the strategy for protecting the business when rates and currencies move, so that the separate choices about protecting the business when rates and currencies move pull the same way. The goal it serves is stated by the policy record. What stands in the way is stated by the risk record. The approach chosen is stated by the policy record. What it chooses not to do is stated by nothing, because the policy record has no field for what it chooses not to do. Why it should work is stated by exposure, which task 9.7.5.2.2 computes, currency exposure, which process 9.10.3 computes and the forecast record. Whether it works is seen from exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. It is settled, and changed, only by the decision rights record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the risk, exposure, currency exposure and forecast records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the policy record."
export const e9_7_5_1: Element = {
  id: "9.7.5.1", level: 4, parent: E9_7_5,
  pcf_id: 12974,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Exposure, words: "protecting the business when rates and currencies move" }, {
    end: proposed({ record: Policy }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ record: Policy }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "the policy record has no field for what it chooses not to do" }, TEMPLATE_DRAFT),
    grounds: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: CurrencyExposureComputation, from: E9_10_3 }, { record: Forecast }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Exposure, place: "inside" },
    { record: CurrencyExposure, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to offset exposure to certain risks", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11209, name: "Manage interest rate risk"
// APQC PCF 8.0, element 11209, definition: "Handling risks arising from changes in the interest rate."
// Ours, printed from the slots below, name: "Manage the financial position in loans and investments tied to interest rates"
// Ours, printed from the slots below, definition: "Manage the financial position in loans and investments tied to interest rates, so that the business can pay what it owes, and is not surprised by a move in loans and investments tied to interest rates. How much is held or owed is stated by exposure, which task 9.7.5.2.2 computes. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the forecast record and the risk record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by exposure, which task 9.7.5.2.3 computes and the financial instrument record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the financial instrument, forecast and risk records. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_2: Element = {
  id: "9.7.5.2", level: 4, parent: E9_7_5,
  pcf_id: 11209,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: Exposure, words: "loans and investments tied to interest rates" }, {
    amount: proposed({ computed: ExposureComputation, from: E9_7_5_2_2 }, TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed([{ record: Forecast }, { record: Risk }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed([{ computed: ExposureComputation, from: E9_7_5_2_3 }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5 },
    { ref: DecisionRights, source: E9_7_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19575, name: "Manage interest rate market data"
// APQC PCF 8.0, element 19575, definition: "Collecting and storing data that pertains to interest rate markets."
// Ours, printed from the slots below, name: "Keep the information about interest rates in the market"
// Ours, printed from the slots below, definition: "Keep the information about interest rates in the market, so that anyone who may see it can rely on what is on record about interest rates in the market. What it says is stated by nothing, because no record holds a market interest rate yet. Where it comes from is stated by nothing, because the design names no source for market interest rates. What it is used for is stated by exposure, which task 9.7.5.2.2 computes. That it is right is shown by nothing, because no record holds a second source to check the rates with. Who may see and change it is stated by nothing, because no record says who may change a market interest rate. How long it is kept is stated by nothing, because no record says how long a market interest rate is kept. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the financial instrument record. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_2_1: Element = {
  id: "9.7.5.2.1", level: 5, parent: E9_7_5_2,
  pcf_id: 19575,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Exposure, words: "interest rates in the market" }, {
    holds: proposed({ none: "no record holds a market interest rate yet" }, TEMPLATE_DRAFT),
    source: proposed({ none: "the design names no source for market interest rates" }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: ExposureComputation, from: E9_7_5_2_2 }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record holds a second source to check the rates with" }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may change a market interest rate" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a market interest rate is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FinancialInstrument, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19576, name: "Determine interest rate exposure for all markets"
// APQC PCF 8.0, element 19576, definition: "Identifying potential interest rate risks for all markets."
// Ours, printed from the slots below, name: "Make the forecast of losses a change in interest rates could bring"
// Ours, printed from the slots below, definition: "Make the forecast of losses a change in interest rates could bring, so that the business prepares for the losses a change in interest rates could bring it is likely to see, and learns how far off it was. What is expected is stated by exposure, which task 9.7.5.2.2 computes. The period it is for is stated by the forecast record. It is worked out from the financial instrument record and the forecast record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the computed figure carries nothing on how sure it is. How far off it turned out is seen from nothing, because no computation yet compares the expected loss with what was lost. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the financial instrument and forecast records. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_2_2: Element = {
  id: "9.7.5.2.2", level: 5, parent: E9_7_5_2,
  pcf_id: 19576,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.48), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Exposure, words: "losses a change in interest rates could bring" }, {
    figure: proposed({ computed: ExposureComputation, from: E9_7_5_2_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ record: FinancialInstrument }, { record: Forecast }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the computed figure carries nothing on how sure it is" }, TEMPLATE_DRAFT),
    error: proposed({ none: "no computation yet compares the expected loss with what was lost" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19577, name: "Determine interest rate hedge requirements in accordance with risk policy"
// APQC PCF 8.0, element 19577, definition: "Deciding the requirements on interest rate investments that are made by trading in futures or options market, on the basis of the accepted risk policy."
// Ours, printed from the slots below, name: "Set each requirement of cover against a change in interest rates"
// Ours, printed from the slots below, definition: "Set each requirement of cover against a change in interest rates, so that whoever makes cover against a change in interest rates, and whoever checks it, mean the same thing by done. What must hold is stated by exposure, which task 9.7.5.2.3 computes. Where it comes from is stated by the policy record and the risk record. What must meet it is stated by the financial instrument record. By when it must hold is stated by nothing, because no record says by when the cover must be in place. That it holds is shown by exposure, which task 9.7.5.2.2 computes. It is changed or dropped only by the decision rights record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the exposure and risk records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_2_3: Element = {
  id: "9.7.5.2.3", level: 5, parent: E9_7_5_2,
  pcf_id: 19577,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Exposure, words: "cover against a change in interest rates" }, {
    must_hold: proposed({ computed: ExposureComputation, from: E9_7_5_2_3 }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Policy }, { record: Risk }], TEMPLATE_DRAFT),
    met_by: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when the cover must be in place" }, TEMPLATE_DRAFT),
    check: proposed({ computed: ExposureComputation, from: E9_7_5_2_2 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19578, name: "Execute interest rate trades"
// APQC PCF 8.0, element 19578, definition: "Performing trading on interest rates."
// Ours, printed from the slots below, name: "Make each transaction for a deal that fixes or swaps an interest rate"
// Ours, printed from the slots below, definition: "Make each transaction for a deal that fixes or swaps an interest rate, so that the money for a deal that fixes or swaps an interest rate moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the financial instrument record. How much is stated by the financial instrument record. What entitles it is stated by exposure, which task 9.7.5.2.3 computes. When it is due, and when it moved, is stated by the financial instrument record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the exposure record is written. It reads the exposure and financial instrument records. It is held to the hedging policy and decision rights records. The founder performs it."
export const e9_7_5_2_4: Element = {
  id: "9.7.5.2.4", level: 5, parent: E9_7_5_2,
  pcf_id: 19578,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.39), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: FinancialInstrument, words: "a deal that fixes or swaps an interest rate" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    amount: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    reason: proposed({ computed: ExposureComputation, from: E9_7_5_2_3 }, TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("A trade makes a hedge, which the design gives to Execute hedging transactions. The parent activity only works out exposure."),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5_2 },
    { ref: DecisionRights, source: E9_7_5_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11210, name: "Manage foreign exchange risk"
// APQC PCF 8.0, element 11210, definition: "Taking care of foreign-exchange risks."
// Ours, printed from the slots below, name: "Manage the financial position in money due in foreign currencies"
// Ours, printed from the slots below, definition: "Manage the financial position in money due in foreign currencies, so that the business can pay what it owes, and is not surprised by a move in money due in foreign currencies. How much is held or owed is stated by exposure, which task 9.7.5.3.2 computes and currency exposure, which process 9.10.3 computes. When it falls due is stated by the financial instrument record and the forecast record. With whom is stated by the financial instrument record. What could change its worth is stated by the exchange rate record and the risk record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by exposure, which task 9.7.5.3.3 computes and the financial instrument record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the currency exposure, exchange rate, financial instrument, forecast and risk records. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_3: Element = {
  id: "9.7.5.3", level: 4, parent: E9_7_5,
  pcf_id: 11210,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: CurrencyExposure, words: "money due in foreign currencies" }, {
    amount: proposed([{ computed: ExposureComputation, from: E9_7_5_3_2 }, { computed: CurrencyExposureComputation, from: E9_10_3 }], TEMPLATE_DRAFT),
    date: proposed([{ record: FinancialInstrument }, { record: Forecast }], TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed([{ record: ExchangeRate }, { record: Risk }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed([{ computed: ExposureComputation, from: E9_7_5_3_3 }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CurrencyExposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5 },
    { ref: DecisionRights, source: E9_7_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19579, name: "Manage foreign exchange market data"
// APQC PCF 8.0, element 19579, definition: "Handling and processing information about changes in foreign exchange rates."
// Ours, printed from the slots below, name: "Keep the information about market exchange rates that could move against the business"
// Ours, printed from the slots below, definition: "Keep the information about market exchange rates that could move against the business, so that anyone who may see it can rely on what is on record about market exchange rates that could move against the business. What it says is stated by the exchange rate record. Where it comes from is stated by the exchange rate record. What it is used for is stated by exposure, which task 9.7.5.3.2 computes. That it is right is shown by nothing, because no record holds a second source to check the rates with. Who may see and change it is stated by nothing, because no record says who may add an exchange rate. How long it is kept is stated by nothing, because an exchange rate is never changed once kept and no record sets an end. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the exchange rate record. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_3_1: Element = {
  id: "9.7.5.3.1", level: 5, parent: E9_7_5_3,
  pcf_id: 19579,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ExchangeRate, words: "market exchange rates that could move against the business" }, {
    holds: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    source: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: ExposureComputation, from: E9_7_5_3_2 }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record holds a second source to check the rates with" }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may add an exchange rate" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "an exchange rate is never changed once kept and no record sets an end" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ExchangeRate, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19580, name: "Determine foreign exchange exposure for all currencies"
// APQC PCF 8.0, element 19580, definition: "Establishing potential foreign exchange risks for all currencies."
// Ours, printed from the slots below, name: "Make the forecast of losses a change in exchange rates could bring"
// Ours, printed from the slots below, definition: "Make the forecast of losses a change in exchange rates could bring, so that the business prepares for the losses a change in exchange rates could bring it is likely to see, and learns how far off it was. What is expected is stated by exposure, which task 9.7.5.3.2 computes. The period it is for is stated by the forecast record. It is worked out from currency exposure, which process 9.10.3 computes, the exchange rate record and the forecast record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the computed figure carries nothing on how sure it is. How far off it turned out is seen from nothing, because no computation yet compares the expected loss with what was lost. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the currency exposure, exchange rate and forecast records. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_3_2: Element = {
  id: "9.7.5.3.2", level: 5, parent: E9_7_5_3,
  pcf_id: 19580,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: CurrencyExposure, words: "losses a change in exchange rates could bring" }, {
    figure: proposed({ computed: ExposureComputation, from: E9_7_5_3_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ computed: CurrencyExposureComputation, from: E9_10_3 }, { record: ExchangeRate }, { record: Forecast }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the computed figure carries nothing on how sure it is" }, TEMPLATE_DRAFT),
    error: proposed({ none: "no computation yet compares the expected loss with what was lost" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CurrencyExposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19581, name: "Determine foreign exchange hedge requirements in accordance with risk policy"
// APQC PCF 8.0, element 19581, definition: "Deciding the requirements on investments in foreign exchange made by trading in futures or options market, on the basis of current risk policy."
// Ours, printed from the slots below, name: "Set each requirement of cover against a change in exchange rates"
// Ours, printed from the slots below, definition: "Set each requirement of cover against a change in exchange rates, so that whoever makes cover against a change in exchange rates, and whoever checks it, mean the same thing by done. What must hold is stated by exposure, which task 9.7.5.3.3 computes. Where it comes from is stated by the policy record and the risk record. What must meet it is stated by the financial instrument record. By when it must hold is stated by nothing, because no record says by when the cover must be in place. That it holds is shown by exposure, which task 9.7.5.3.2 computes. It is changed or dropped only by the decision rights record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the exposure and risk records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_3_3: Element = {
  id: "9.7.5.3.3", level: 5, parent: E9_7_5_3,
  pcf_id: 19581,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Exposure, words: "cover against a change in exchange rates" }, {
    must_hold: proposed({ computed: ExposureComputation, from: E9_7_5_3_3 }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Policy }, { record: Risk }], TEMPLATE_DRAFT),
    met_by: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when the cover must be in place" }, TEMPLATE_DRAFT),
    check: proposed({ computed: ExposureComputation, from: E9_7_5_3_2 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19582, name: "Execute foreign exchange trades"
// APQC PCF 8.0, element 19582, definition: "Executing all aspects for foreign exchange trade within foreign exchange market. This includes buying, selling, and exchanging currencies at the current or expressed price point."
// Ours, printed from the slots below, name: "Make each transaction for a deal that buys, sells or fixes the price of a currency"
// Ours, printed from the slots below, definition: "Make each transaction for a deal that buys, sells or fixes the price of a currency, so that the money for a deal that buys, sells or fixes the price of a currency moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the financial instrument record. How much is stated by the financial instrument record and the exchange rate record. What entitles it is stated by exposure, which task 9.7.5.3.3 computes. When it is due, and when it moved, is stated by the financial instrument record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the exposure record is written. It reads the exposure, exchange rate and financial instrument records. It is held to the hedging policy and decision rights records. The founder performs it."
export const e9_7_5_3_4: Element = {
  id: "9.7.5.3.4", level: 5, parent: E9_7_5_3,
  pcf_id: 19582,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.6), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: ExchangeRate, words: "a deal that buys, sells or fixes the price of a currency" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    amount: proposed([{ record: FinancialInstrument }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    reason: proposed({ computed: ExposureComputation, from: E9_7_5_3_3 }, TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("A trade makes a hedge, which the design gives to Execute hedging transactions. The parent activity only works out exposure."),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5_3 },
    { ref: DecisionRights, source: E9_7_5_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19583, name: "Manage foreign exchange balance sheet risk"
// APQC PCF 8.0, element 19583, definition: "Overseeing the foreign exchange balance sheet with an eye towards potential risk. Risks include changes in conversion rates between the time the transaction occurred and when it is completed, or when transactions are made in a denomination other than that of the organization's base currency."
// Ours, printed from the slots below, name: "Watch the financial position in foreign-currency assets and debts on the balance sheet"
// Ours, printed from the slots below, definition: "Watch the financial position in foreign-currency assets and debts on the balance sheet, so that the business can pay what it owes, and is not surprised by a move in foreign-currency assets and debts on the balance sheet. How much is held or owed is stated by currency exposure, which process 9.10.3 computes and exposure, which task 9.7.5.3.5 computes. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the exchange rate record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the whether to hedge a currency decision. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the currency exposure, exchange rate and financial instrument records. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_3_5: Element = {
  id: "9.7.5.3.5", level: 5, parent: E9_7_5_3,
  pcf_id: 19583,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: CurrencyExposure, words: "foreign-currency assets and debts on the balance sheet" }, {
    amount: proposed([{ computed: CurrencyExposureComputation, from: E9_10_3 }, { computed: ExposureComputation, from: E9_7_5_3_5 }], TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: HedgeCurrencyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CurrencyExposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11211, name: "Manage exposure risk"
// APQC PCF 8.0, element 11211, definition: "Taking care of exposure risks. Maintain financial investments in particular investments or a portfolios that could be risky for the organization."
// Ours, printed from the slots below, name: "Manage the financial position in money customers owe on credit"
// Ours, printed from the slots below, definition: "Manage the financial position in money customers owe on credit, so that the business can pay what it owes, and is not surprised by a move in money customers owe on credit. How much is held or owed is stated by exposure, which task 9.7.5.4.1 computes and receivables, which activity 9.2.3.4 computes. When it falls due is stated by the invoice record. With whom is stated by the invoice record. What could change its worth is stated by the risk record and credit score, which activity 9.2.1.3 computes. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the credit decision. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the risk, financial instrument and forecast records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4: Element = {
  id: "9.7.5.4", level: 4, parent: E9_7_5,
  pcf_id: 11211,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.61), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: Exposure, words: "money customers owe on credit" }, {
    amount: proposed([{ computed: ExposureComputation, from: E9_7_5_4_1 }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    date: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    with: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    moves: proposed([{ record: Risk }, { computed: CreditScoreComputation, from: E9_2_1_3 }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19584, name: "Determine current customer exposures and limit exceptions"
// APQC PCF 8.0, element 19584, definition: "Establishing ongoing risks that the customers face, and the exceptions to exceeded limits."
// Ours, printed from the slots below, name: "Make the assessment of each customer's debt against its credit limit"
// Ours, printed from the slots below, definition: "Make the assessment of each customer's debt against its credit limit, so that whether each customer's debt against its credit limit is good enough is known from evidence, and something is done about it. What is looked at is stated by receivables, which activity 9.2.3.4 computes. It is held against the policy record and the credit decision. The evidence is stated by receivables, which activity 9.2.3.4 computes and the invoice record. What was found is stated by exposure, which task 9.7.5.4.1 computes. Who judges is stated by the process record. What is done about it is stated by the credit decision. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the risk and forecast records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4_1: Element = {
  id: "9.7.5.4.1", level: 5, parent: E9_7_5_4,
  pcf_id: 19584,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.35), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Exposure, words: "each customer's debt against its credit limit" }, {
    of: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    against: proposed([{ record: Policy }, { decision: CreditDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ReceivablesComputation, from: E9_2_3_4 }, { record: Invoice }], TEMPLATE_DRAFT),
    found: proposed({ computed: ExposureComputation, from: E9_7_5_4_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19585, name: "Resolve customer exposure limit violations"
// APQC PCF 8.0, element 19585, definition: "Settling cases that involve violations of customer exposure limit."
// Ours, printed from the slots below, name: "Resolve each issue with a customer who owes more than its credit limit"
// Ours, printed from the slots below, definition: "Resolve each issue with a customer who owes more than its credit limit, so that what has gone wrong with a customer who owes more than its credit limit is put right, and does not come back. What went wrong is stated by exposure, which task 9.7.5.4.1 computes. Whom it harms, and how badly, is stated by exposure, which task 9.7.5.4.1 computes and receivables, which activity 9.2.3.4 computes. Why it happened is stated by nothing, because no record says why a customer went over its limit. What puts it right is stated by the credit decision. Who answers for it is stated by the process record. That it is over is shown by exposure, which task 9.7.5.4.2 computes. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the exposure and risk records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4_2: Element = {
  id: "9.7.5.4.2", level: 5, parent: E9_7_5_4,
  pcf_id: 19585,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: Exposure, words: "a customer who owes more than its credit limit" }, {
    what: proposed({ computed: ExposureComputation, from: E9_7_5_4_1 }, TEMPLATE_DRAFT),
    harmed: proposed([{ computed: ExposureComputation, from: E9_7_5_4_1 }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    cause: proposed({ none: "no record says why a customer went over its limit" }, TEMPLATE_DRAFT),
    fix: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: ExposureComputation, from: E9_7_5_4_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19586, name: "Manage customer collateral"
// APQC PCF 8.0, element 19586, definition: "Handling customer securities to recover loans that are not paid back."
// Ours, printed from the slots below, name: "Keep the agreement on what a customer pledges against its debt"
// Ours, printed from the slots below, definition: "Keep the agreement on what a customer pledges against its debt, so that each side knows what it promised about what a customer pledges against its debt, and can hold the other to it. Who is bound is stated by the financial instrument record. What each side must do is stated by the financial instrument record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the financial instrument record. Whether it is kept is seen from exposure, which task 9.7.5.4.3 computes. What follows when it is not kept is stated by nothing, because the record names what is pledged but not when it may be taken. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the exposure and financial instrument records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4_3: Element = {
  id: "9.7.5.4.3", level: 5, parent: E9_7_5_4,
  pcf_id: 19586,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: FinancialInstrument, words: "what a customer pledges against its debt" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    promises: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ExposureComputation, from: E9_7_5_4_3 }, TEMPLATE_DRAFT),
    broken: proposed({ none: "the record names what is pledged but not when it may be taken" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to recover loans that are not paid back", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19587, name: "Perform annual customer credit reviews"
// APQC PCF 8.0, element 19587, definition: "Conducting reviews to assess customer credit on a yearly basis. Introduce changes or make recommendations, if needed."
// Ours, printed from the slots below, name: "Make the assessment of each customer's credit over the past year"
// Ours, printed from the slots below, definition: "Make the assessment of each customer's credit over the past year, so that whether each customer's credit over the past year is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer account record. It is held against the policy record. The evidence is stated by credit score, which activity 9.2.1.3 computes, the invoice record and the payment record. What was found is stated by exposure, which task 9.7.5.4.4 computes. Who judges is stated by the process record. What is done about it is stated by the credit decision. It starts when a scheduled credit review falls due. It reads the exposure and risk records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4_4: Element = {
  id: "9.7.5.4.4", level: 5, parent: E9_7_5_4,
  pcf_id: 19587,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Exposure, words: "each customer's credit over the past year" }, {
    of: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: CreditScoreComputation, from: E9_2_1_3 }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    found: proposed({ computed: ExposureComputation, from: E9_7_5_4_4 }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: CreditReviewDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20137, name: "Execute hedging transactions"
// APQC PCF 8.0, element 20137, definition: "Implementing hedging strategy in attempt to alleviate risk. This will include all options, depravities, and futures contracts agreed upon in Develop risk management/hedging strategy [12974]."
// Ours, printed from the slots below, name: "Manage the portfolio of deals that protect against moving rates and currencies"
// Ours, printed from the slots below, definition: "Manage the portfolio of deals that protect against moving rates and currencies, so that money and time go to the deals that protect against moving rates and currencies that serve the business best, and stop going to the rest. What is in it is stated by the financial instrument record. Each is judged by exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. How much each one gets is stated by the financial instrument record. How the whole is balanced is stated by the policy record. What leaves it, and why, is stated by the financial instrument record. Who decides is stated by the decision rights record. It starts when the exposure record is written. It reads the exposure, currency exposure, exchange rate, financial instrument, forecast and risk records. It is held to the hedging policy and decision rights records. The founder performs it. It writes the financial instrument record."
export const e9_7_5_5: Element = {
  id: "9.7.5.5", level: 4, parent: E9_7_5,
  pcf_id: 20137,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.4), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: FinancialInstrument, words: "deals that protect against moving rates and currencies" }, {
    members: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    judged_by: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    share: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    balance: proposed({ record: Policy }, TEMPLATE_DRAFT),
    dropped: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: CurrencyExposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5 },
    { ref: DecisionRights, source: E9_7_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19588, name: "Measure physical positions"
// APQC PCF 8.0, element 19588, definition: "Evaluating investments made in some market to offset the risks of investing in a contrary or opposing market."
// Ours, printed from the slots below, name: "Measure the financial position in the real sales, purchases and debts that need protecting"
// Ours, printed from the slots below, definition: "Measure the financial position in the real sales, purchases and debts that need protecting, so that the business can pay what it owes, and is not surprised by a move in the real sales, purchases and debts that need protecting. How much is held or owed is stated by exposure, which task 9.7.5.2.2 computes and currency exposure, which process 9.10.3 computes. When it falls due is stated by the forecast record. With whom is stated by nothing, because the figures are added up and do not name the other side. What could change its worth is stated by the exchange rate record and the forecast record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the financial instrument record. It starts when the exposure record is written. It reads the exposure, currency exposure and forecast records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the financial instrument record."
export const e9_7_5_5_1: Element = {
  id: "9.7.5.5.1", level: 5, parent: E9_7_5_5,
  pcf_id: 19588,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.28), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: Exposure, words: "the real sales, purchases and debts that need protecting" }, {
    amount: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: CurrencyExposureComputation, from: E9_10_3 }], TEMPLATE_DRAFT),
    date: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    with: proposed({ none: "the figures are added up and do not name the other side" }, TEMPLATE_DRAFT),
    moves: proposed([{ record: ExchangeRate }, { record: Forecast }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: CurrencyExposure, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19589, name: "Establish hedges"
// APQC PCF 8.0, element 19589, definition: "Determining which hedge options to execute."
// Ours, printed from the slots below, name: "Make the decision about which protecting deals to take out"
// Ours, printed from the slots below, definition: "Make the decision about which protecting deals to take out, so that the choice about which protecting deals to take out is made once, by the one who may make it, for reasons that can be read later. The question is stated by exposure, which task 9.7.5.2.3 computes and exposure, which task 9.7.5.3.3 computes. What could be chosen is stated by nothing, because no record keeps the deals that were not chosen. The options are judged by the policy record. What is known about each option is stated by the exchange rate record, exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the financial instrument record. It starts when the exposure record is written. It reads the exposure and exchange rate records. It is held to the hedging policy and decision rights records. The founder performs it. It writes the financial instrument record."
export const e9_7_5_5_2: Element = {
  id: "9.7.5.5.2", level: 5, parent: E9_7_5_5,
  pcf_id: 19589,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: FinancialInstrument, words: "which protecting deals to take out" }, {
    question: proposed([{ computed: ExposureComputation, from: E9_7_5_2_3 }, { computed: ExposureComputation, from: E9_7_5_3_3 }], TEMPLATE_DRAFT),
    options: proposed({ none: "no record keeps the deals that were not chosen" }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ExchangeRate }, { computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5_5 },
    { ref: DecisionRights, source: E9_7_5_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19590, name: "Unwind hedges"
// APQC PCF 8.0, element 19590, definition: "Closing out a position or cashing in derivatives early."
// Ours, printed from the slots below, name: "Settle each transaction for ending a protecting deal early"
// Ours, printed from the slots below, definition: "Settle each transaction for ending a protecting deal early, so that the money for ending a protecting deal early moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the financial instrument record. How much is stated by the financial instrument record. What entitles it is stated by exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. When it is due, and when it moved, is stated by the financial instrument record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the exposure record is written. It reads the financial instrument and exposure records. It is held to the hedging policy and decision rights records. The founder performs it. It writes the financial instrument record."
export const e9_7_5_5_3: Element = {
  id: "9.7.5.5.3", level: 5, parent: E9_7_5_5,
  pcf_id: 19590,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: FinancialInstrument, words: "ending a protecting deal early" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    amount: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Exposure, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5_5 },
    { ref: DecisionRights, source: E9_7_5_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11213, name: "Evaluate and refine hedging positions"
// APQC PCF 8.0, element 11213, definition: "Examining options in the market for hedging investments. Select an option."
// Ours, printed from the slots below, name: "Review the performance of each protecting deal"
// Ours, printed from the slots below, definition: "Review the performance of each protecting deal, so that where each protecting deal falls short is seen while there is still time to act. What was expected is stated by the policy record and the financial instrument record. What happened is stated by the financial instrument record and the exchange rate record. How far apart the two are is exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. Why they differ is stated by the exchange rate record. What is done about it is stated by the financial instrument record. It starts when the exposure record is written. It reads the financial instrument, exposure and exchange rate records. It is held to the hedging policy record. The finance agent performs it. It writes the financial instrument record."
export const e9_7_5_5_4: Element = {
  id: "9.7.5.5.4", level: 5, parent: E9_7_5_5,
  pcf_id: 11213,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: FinancialInstrument, words: "each protecting deal" }, {
    expected: proposed([{ record: Policy }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    happened: proposed([{ record: FinancialInstrument }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    gap: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    causes: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    answer: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Exposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11215, name: "Monitor credit"
// APQC PCF 8.0, element 11215, definition: "Revising credit reports periodically for accurateness and changes that could be suggestive of duplicitous activity."
// Ours, printed from the slots below, name: "Watch each risk to being paid by the other side of a protecting deal"
// Ours, printed from the slots below, definition: "Watch each risk to being paid by the other side of a protecting deal, so that what could harm being paid by the other side of a protecting deal is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record and the financial instrument record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and the financial instrument record. What is done about it is stated by the financial instrument record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the exposure record is written. It reads the financial instrument and risk records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the financial instrument record."
export const e9_7_5_5_5: Element = {
  id: "9.7.5.5.5", level: 5, parent: E9_7_5_5,
  pcf_id: 11215,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: FinancialInstrument, words: "being paid by the other side of a protecting deal" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    answer: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11214, name: "Produce hedge accounting transactions and reports"
// APQC PCF 8.0, element 11214, definition: "Preparing and documenting accounts and records of all hedging investment transactions to reduce risks due to change in markets."
// Ours, printed from the slots below, name: "Post to the accounts for deals that protect against moving rates and currencies"
// Ours, printed from the slots below, definition: "Post to the accounts for deals that protect against moving rates and currencies, so that what came in and went out for deals that protect against moving rates and currencies can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the financial instrument record and the exchange rate record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. Its other object is the report on protection against moving rates and currencies, so that its readers know how protection against moving rates and currencies stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the whether to hedge a currency decision. The period it covers is stated by the hedge report record. What it says is stated by the hedge report record. Its figures come from the financial instrument record, the exchange rate record, exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. When it is due is stated by nothing, because no record sets when this report is due. Who stands behind it is stated by the artifact record. It starts when the financial instrument record is written or the exposure record is written. It reads the financial instrument, exchange rate and exposure records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the journal entry record. It compiles hedge report."
export const e9_7_5_6: Element = {
  id: "9.7.5.6", level: 4, parent: E9_7_5,
  pcf_id: 11214,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FinancialInstrument, words: "deals that protect against moving rates and currencies" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: FinancialInstrument }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ReportTemplate, { of: FinancialInstrument, words: "protection against moving rates and currencies" }, {
      readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
      decides: proposed({ decision: HedgeCurrencyDecision }, TEMPLATE_DRAFT),
      period: proposed({ record: HedgeReportDocument }, TEMPLATE_DRAFT),
      content: proposed({ record: HedgeReportDocument }, TEMPLATE_DRAFT),
      source: proposed([{ record: FinancialInstrument }, { record: ExchangeRate }, { computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
      due: proposed({ none: "no record sets when this report is due" }, TEMPLATE_DRAFT),
      signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: HedgeReportDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Exposure, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
