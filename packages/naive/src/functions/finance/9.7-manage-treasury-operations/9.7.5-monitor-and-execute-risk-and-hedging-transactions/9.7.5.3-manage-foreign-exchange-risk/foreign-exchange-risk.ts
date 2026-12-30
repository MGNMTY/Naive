import { Effect } from "effect";
import { placeOf } from "../../../../../engine/program/acts.ts";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { currencies, currencyCode, moreThanOneCurrency } from "../../../more-than-one-currency.ts";
import { recordsIn } from "../../../what-the-rules-read.ts";

/** Every currency a value names, in a field of its own or of an amount inside it. Pure. */
const named = (v: unknown): readonly string[] => typeof v !== "object" || v === null ? [] : Object.entries(v).flatMap(([k, x]) => {
  const code = /(^|_)currency$/.test(k) ? currencyCode(x) : null;
  return code ? [code] : named(x);
});

/**
 * Whether money is at stake in a second currency. The shared rule reads the accounts, the spend and the orders. This one
 * reads the records the position is worked out from as well, because a bill in euros may be in the books alone.
 */
export const secondCurrency = Effect.fn("secondCurrency")(function* (ctx: StepContext) {
  const shared = yield* moreThanOneCurrency(ctx);
  if (shared.holds) return shared;
  const seen = new Set((yield* currencies(ctx.dir)).keys());
  for (const type of [JournalEntry, FinancialInstrument, Forecast, ExchangeRate]) for (const { record } of yield* recordsIn<unknown>(ctx.dir, placeOf(type))) for (const code of named(record)) seen.add(code);
  return seen.size > 1 ? { holds: true, why: `the business records amounts in ${seen.size} currencies: ${[...seen].toSorted().join(", ")}` } : shared;
});

/** The rule element 9.7.5.3 runs. */
export const foreignExchangeRiskRule: CodeStep = { element: "9.7.5.3", from: "finance/9-7-5-monitor-and-execute-risk-and-hedging-transactions", step: "foreign-exchange-risk", kind: "test", run: secondCurrency };
