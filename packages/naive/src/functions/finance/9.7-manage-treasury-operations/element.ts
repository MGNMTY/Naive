import { E9, E9_7_2_1 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { FinancialPosition } from "../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { CashTimingDecision, HedgeCurrencyDecision, MoneySummaryComputation } from "../../shared/owed.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10734, name: "Manage treasury operations"
// APQC PCF 8.0, element 10734, definition: "Managing business's investments in trading in bonds, currencies, financial derivatives, etc. Manage the financial assets and holdings of the organization. Optimize the organization's liquidity. Invest excess cash. Reduce financial risks. Suggested KPIs"
// Ours, printed from the slots below, name: "Manage the financial position in cash, loans and investments"
// Ours, printed from the slots below, definition: "Manage the financial position in cash, loans and investments, so that the business can pay what it owes, and is not surprised by a move in cash, loans and investments. How much is held or owed is stated by money summary, which activity 9.7.2.1 computes and the financial instrument record. When it falls due is stated by the financial instrument record. With whom is stated by the money account record and the financial instrument record. What could change its worth is stated by the exchange rate record and the risk record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the timing of payments decision and the whether to hedge a currency decision. It starts when a new money account is added, a new financial instrument is added, the bank sync runs, a cash line crosses a threshold, a second legal entity is added, a period ends, the intake of a new business is finished, a raise opens, a financial instrument is signed, a restructuring decision is made in Strategy, exposure crosses the hedging policy's line, a hedge matures, an anomaly is found on a money account, a customer disputes a charge or payment, a supplier disputes a charge or payment or a person reports a fraud or dispute. It reads the connection, payables, receivables, budget, ledger account, relationship, goal, exit, obligation, exchange rate, currency exposure, invoice, risk, supplier, people and customer account records. It is held to the delegation, treasury policy, founder agreement, investment policy, hedging policy and decision rights records. The finance agent performs it. It writes the control, control test, forecast, account reconciliation, payee account check, money account, payment, payment application, ownership, raise, fund thesis, fund terms, credit review, market rate, financial instrument, policy, journal entry, hedge designation and fraud case records. It records the timing of payments and whether to report a fraud decisions. It raises a request to set the security requirements on bank connections, a request to commit a relationship with an investor, lender or intermediary and a legal matter request. It computes money summary, issuer exposure and exposure. It compiles in-house account statement, debt and investment report and hedge report."
export const e9_7: Element = {
  id: "9.7", level: 2, parent: E9,
  pcf_id: 10734,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: MoneyAccount, words: "cash, loans and investments" }, {
    amount: proposed([{ computed: MoneySummaryComputation, from: E9_7_2_1 }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed([{ record: MoneyAccount }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    moves: proposed([{ record: ExchangeRate }, { record: Risk }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed([{ decision: CashTimingDecision }, { decision: HedgeCurrencyDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
