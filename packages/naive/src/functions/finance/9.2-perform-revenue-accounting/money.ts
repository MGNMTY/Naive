// Amounts of money for the rules of 9.2. Two currencies are never added up: a figure is worked out in one currency at a
// time, and a business that bills in more than one gets each figure once for each. Pure.

import { sum, type Money } from "../figures-and-words.ts";

/** The amounts in one currency, added up. */
export const sumIn = (currency: string, amounts: readonly (Money | undefined)[]): number => sum(amounts.flatMap((m) => m?.currency === currency ? [m.value] : []));

/** A figure in the one currency there is, or by currency when there are more. */
export const inEach = <T>(currencies: readonly string[], figure: (_currency: string) => T): T | Readonly<Record<string, T>> => {
  const all = [...new Set(currencies)].toSorted();
  return all.length > 1 ? Object.fromEntries(all.map((c) => [c, figure(c)])) : figure(all[0] ?? "");
};
/** One entry for each key, its rows handed to the figure together, in the order the keys first come up. */
export const by = <T, V>(rows: readonly T[], key: (_row: T) => string, figure: (_rows: readonly T[]) => V): Readonly<Record<string, V>> =>
  Object.fromEntries([...new Set(rows.map(key))].map((k) => [k, figure(rows.filter((r) => key(r) === k))]));
/** The currency of something with an amount to pay. */
export const currencyOf = (b: { readonly value: { readonly payable_amount: Money } }): string => b.value.payable_amount.currency;
/** A figure on its own while it is about one thing, such as one customer, and by thing when it is about more. */
export const inOneOrEach = <T, V>(rows: readonly T[], key: (_row: T) => string, figure: (_rows: readonly T[]) => V): V | Readonly<Record<string, V>> =>
  new Set(rows.map(key)).size > 1 ? by(rows, key, figure) : figure(rows);
