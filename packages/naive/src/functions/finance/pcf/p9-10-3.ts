// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_3_4, E9_10 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E11_1_2, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CurrencyExposureComputation } from "../../metamodel/owed-computations.ts";
import { HedgingPolicyControl } from "../../metamodel/owed-controls.ts";
import { HedgeCurrencyDecision } from "../../metamodel/owed-decisions.ts";
import { CurrencyExposure } from "../../metamodel/owed-records.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { ExchangeRateLineCrossed, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10769, name: "Monitor currency exposure/hedge currency"
// APQC PCF 8.0, element 10769, definition: "Assessing exposure to potential financial losses as a result of changes in the value of currencies. Forecast the impact of movements in foreign currency values. Enter into financial transactions designed to offset or limit potential exposure to loss."
export const e9_10_3: Element = {
  id: "9.10.3", level: 3, parent: E9_10,
  pcf_id: 10769,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CurrencyExposure, type: "computed", place: "inside", by: CurrencyExposureComputation },
    { record: HedgeCurrencyDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ExchangeRate, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ExchangeRateLineCrossed },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to offset or limit potential exposure to loss", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
