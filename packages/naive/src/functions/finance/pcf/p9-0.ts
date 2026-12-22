// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { FinancialPosition } from "../../metamodel/head-nouns.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CashTimingDecision = owed("cash-timing", "decision", "a decision kind with no module yet", "timing of payments");
const FundingStrategyDecision = owed("funding-strategy", "decision", "a decision kind with no module yet", "funding strategy");

// APQC PCF 8.0, element 17058, name: "Manage Financial Resources"
// APQC PCF 8.0, element 17058, definition: "Overseeing key back-office processes for organizations. This category includes process groups related to planning and management accounting, revenue accounting, general accounting and reporting, fixed-asset project accounting, payroll, accounts payable and expense reimbursements, treasury operations, internal controls, tax management, international funds/consolidation, and global trade services. Suggested KPIs"
// Ours, printed from the slots below, name: "Manage the financial position in all the business's money"
// Ours, printed from the slots below, definition: "Manage the financial position in all the business's money, so that the business can pay what it owes, and is not surprised by a move in all the business's money. How much is held or owed is stated by the money summary record and the journal entry record. When it falls due is stated by the invoice record, the financial instrument record and the obligation record. With whom is stated by the invoice record and the financial instrument record. What could change its worth is stated by the exchange rate record and the risk record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the funding strategy decision and the timing of payments decision."
export const e9: Element = {
  id: "9.0", level: 1, parent: BUSINESS,
  pcf_id: 17058,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: MoneySummary, words: "all the business's money" }, {
    amount: proposed([{ record: MoneySummary }, { record: JournalEntry }], TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: FinancialInstrument }, { record: Obligation }], TEMPLATE_DRAFT),
    with: proposed([{ record: Invoice }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    moves: proposed([{ record: ExchangeRate }, { record: Risk }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed([{ decision: FundingStrategyDecision }, { decision: CashTimingDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  controls: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  mechanism: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  trigger: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  conditions: hole("it follows the function's contract, which a person writes and confirms (B2)"),
  purpose: hole("a person says what the business gets from this function (B2)"),
  arrows: derived(readersOfWhatItWrites),
};
