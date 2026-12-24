import { Effect } from "effect";
import type { StepContext } from "../../engine/program/code.ts";
import type { SpendRegister } from "../../records/types/records.d.ts";
import { moneyAccounts, recordsIn } from "./what-the-rules-read.ts";

/** An ISO 4217 code, or null. Pure. */
export const currencyCode = (v: unknown): string | null => (typeof v === "string" && /^[A-Z]{3}$/.test(v) ? v : null);

/**
 * Every currency the business holds, bills or pays in, each with the records it was read from: the money accounts'
 * balances, the spend register, the budgets, the purchase orders, the service offers and the engagements.
 */
export const currencies = Effect.fnUntraced(function* (dir: string) {
  const seen = new Map<string, Set<string>>();
  const add = (v: unknown, where: string): void => {
    const code = currencyCode(v);
    if (!code) return;
    const at = seen.get(code) ?? new Set<string>();
    at.add(where);
    seen.set(code, at);
  };
  for (const a of yield* moneyAccounts(dir)) {
    const balance: unknown = a.record.balance;
    add(balance !== null && typeof balance === "object" ? (balance as { currency?: unknown }).currency : null, "the money accounts");
  }
  for (const s of yield* recordsIn<SpendRegister>(dir, "finance/spend")) add(s.record.currency, "the spend register");
  for (const b of yield* recordsIn<{ currency?: unknown }>(dir, "finance/budget")) add(b.record.currency, "the budgets");
  for (const p of yield* recordsIn<{ currency?: unknown }>(dir, "supply-chain/purchase-orders")) add(p.record.currency, "the purchase orders");
  for (const o of yield* recordsIn<{ currency?: unknown }>(dir, "service-delivery/offers")) add(o.record.currency, "the service offers");
  for (const e of yield* recordsIn<{ currency?: unknown }>(dir, "service-delivery/engagements")) add(e.record.currency, "the engagements");
  return seen;
});

/** The test of "the venture holds, bills or pays in more than one currency", read from the records that name one. */
export const moreThanOneCurrency = Effect.fn("moreThanOneCurrency")(function* (ctx: StepContext) {
  const found = yield* currencies(ctx.dir);
  const named = [...found].toSorted(([a], [b]) => a.localeCompare(b)).map(([code, where]) => `${code} (${[...where].toSorted().join(", ")})`).join("; ");
  if (found.size > 1) return { holds: true, why: `the business records amounts in ${found.size} currencies: ${named}` };
  if (found.size === 1) return { holds: false, why: `every amount the business records is in ${named}, so it holds, bills and pays in one currency` };
  return { holds: false, why: "no account, spend line, budget, purchase order, offer or engagement names a currency, so there is none to measure" };
});
