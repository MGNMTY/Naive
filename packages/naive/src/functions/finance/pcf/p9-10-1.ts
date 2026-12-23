// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9_1_1, E9_1_2, E9_7_1, E9_7_4, E9_7_5, E9_10, E9_10_3 } from "./handles.ts";
import { E13_2_1, E13_4_1, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E2_1_1 } from "../../products/pcf/handles.ts";
import { E11_1_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_2_3, E1_2_7, E1_3_1, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CurrencyExposureComputation = owed("currency-exposure", "computation", "a computation with no module yet");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ExchangeRateNeeded = owed("exchange-rate-needed", "trigger", "a request with no module yet", "a currency conversion needs a rate");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const RateFeedSynced = owed("rate-feed-synced", "trigger", "an event with no module yet", "the exchange rate feed syncs");

// APQC PCF 8.0, element 10767, name: "Monitor international rates"
// APQC PCF 8.0, element 10767, definition: "Forecasting and monitoring changes in foreign currency value or interest rates around the world that play an important role in the organization."
// Ours, printed from the slots below, name: "Record the information about the exchange rates used to book deals"
// Ours, printed from the slots below, definition: "Record the information about the exchange rates used to book deals, so that anyone who may see it can rely on what is on record about the exchange rates used to book deals. What it says is stated by the exchange rate record. Where it comes from is stated by the connection record and the exchange rate record. What it is used for is stated by the journal entry record and currency exposure, which process 9.10.3 computes. That it is right is shown by nothing, because no record holds a second source to check the rates with. Who may see and change it is stated by nothing, because no record says who may add an exchange rate. How long it is kept is stated by nothing, because an exchange rate is never changed once kept and no record sets an end. It starts when a currency conversion needs a rate, a period ends or the exchange rate feed syncs. It reads the connection record. The finance agent performs it. It writes the exchange rate record."
export const e9_10_1: Element = {
  id: "9.10.1", level: 3, parent: E9_10,
  pcf_id: 10767,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.47), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ExchangeRate, words: "the exchange rates used to book deals" }, {
    holds: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    source: proposed([{ record: Connection }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: JournalEntry }, { computed: CurrencyExposureComputation, from: E9_10_3 }], TEMPLATE_DRAFT),
    correct: proposed({ none: "no record holds a second source to check the rates with" }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may add an exchange rate" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "an exchange rate is never changed once kept and no record sets an end" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExchangeRate, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: Connection, place: "inside" }], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: ExchangeRateNeeded },
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: RateFeedSynced },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_1_1,"kind":"input"},{"to":E9_7_4,"kind":"input"},{"to":E9_7_5,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E9_7_1,"kind":"input"},{"to":E9_10_3,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
