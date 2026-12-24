import { E9_7_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FinancialPosition } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, TreasuryPolicyControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10894, name: "Manage cash equivalents"
// APQC PCF 8.0, element 10894, definition: "Taking care of all cash-related activities in the business. Utilize short-term assets that can be easily convertible into cash, such as marketable securities, commercial paper and short-term government bonds, and treasury bills."
// Ours, printed from the slots below, name: "Manage the financial position in spare cash put into short, safe investments"
// Ours, printed from the slots below, definition: "Manage the financial position in spare cash put into short, safe investments, so that the business can pay what it owes, and is not surprised by a move in spare cash put into short, safe investments. How much is held or owed is stated by the financial instrument record. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the financial instrument record and the forecast record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the financial instrument record. It starts when the money summary record is written. It reads the money summary and forecast records. It is held to the treasury policy and decision rights records. The founder performs it. It writes the financial instrument record."
export const e9_7_2_2: Element = {
  id: "9.7.2.2", level: 4, parent: E9_7_2,
  pcf_id: 10894,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: FinancialInstrument, words: "spare cash put into short, safe investments" }, {
    amount: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed([{ record: FinancialInstrument }, { record: Forecast }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Forecast, place: "inside" },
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
