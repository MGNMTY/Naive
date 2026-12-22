// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_10_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { FinancialPosition } from "../../metamodel/head-nouns.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CurrencyExposureComputation = owed("currency-exposure", "computation", "a computation with no module yet");
const HedgeCurrencyDecision = owed("hedge-currency", "decision", "a decision kind with no module yet", "whether to hedge a currency");
const CurrencyExposure = owed("currency-exposure", "record-type", "a derived record type with no module yet");

// APQC PCF 8.0, element 10737, name: "Manage international funds/consolidation"
// APQC PCF 8.0, element 10737, definition: "Managing cash collections and disbursements made by operating units across the enterprise. When appropriate, transfer cash from the operating units to parent-level bank accounts managed by the organization's treasury team."
// Ours, printed from the slots below, name: "Manage the financial position in money held, earned and owed in other countries"
// Ours, printed from the slots below, definition: "Manage the financial position in money held, earned and owed in other countries, so that the business can pay what it owes, and is not surprised by a move in money held, earned and owed in other countries. How much is held or owed is stated by currency exposure, which process 9.10.3 computes and the money account record. When it falls due is stated by the invoice record. With whom is stated by the invoice record and the money account record. What could change its worth is stated by the exchange rate record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the whether to hedge a currency decision. It starts when a currency conversion needs a rate, the exchange rate feed syncs, an invoice is in another currency, a bill is in another currency, a payment is in another currency, an exchange rate moves past a line or a period ends. It reads the connection, invoice, forecast, financial instrument and money account records. It is held to the decision rights, hedging policy and accounting policies records. The finance agent performs it. It writes the exchange rate, payment, financial statement and journal entry records. It records the whether to hedge a currency decision. It computes currency exposure."
export const e9_10: Element = {
  id: "9.10", level: 2, parent: E9,
  pcf_id: 10737,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: CurrencyExposure, words: "money held, earned and owed in other countries" }, {
    amount: proposed([{ computed: CurrencyExposureComputation, from: E9_10_3 }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    date: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    with: proposed([{ record: Invoice }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    moves: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: HedgeCurrencyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
