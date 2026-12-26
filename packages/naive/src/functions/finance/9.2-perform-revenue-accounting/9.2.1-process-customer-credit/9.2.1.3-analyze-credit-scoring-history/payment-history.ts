// How promptly a customer has paid (9.2.1.3): worked out from the bills and the receipts, and stored nowhere. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { currencyOf, inEach, inOneOrEach, sumIn } from "../../money.ts";
import { inWords, sum, type Figures } from "../../../figures-and-words.ts";
import { billsOf, customerOf, looseReceipts, onTime, paidLateBy, type Bill } from "../../receivables.ts";

/** Bills that say something about paying: with a due day, and not in dispute. */
const telling = (f: Facts): readonly Bill[] => billsOf(f).filter((b) => b.value.status !== "disputed" && (b.value.due_date !== undefined || Boolean(b.value.installments?.length)));

/** The share of what fell due that was paid by its day. */
const shareOf = (f: Facts, bills: readonly Bill[]): number => { const each = bills.map((b) => onTime(f, b)); return sum(each.map((x) => x.paid)) / sum(each.map((x) => x.due)); };
export const figures = (f: Facts): Figures => {
  const bills = telling(f), fell = bills.filter((b) => onTime(f, b).due > 0);
  return {
    "How many days early or late the customer paid each bill": Object.fromEntries(bills.flatMap((b) => { const days = paidLateBy(f, b); return days === undefined ? [] : [[b.id, days]]; })),
    "The share of what they were billed that they paid on time": fell.length ? inOneOrEach(fell, customerOf, (own) => inEach(own.map(currencyOf), (c) => shareOf(f, own.filter((b) => currencyOf(b) === c)))) : null,
  };
};
/** The bills and the receipts the history does not count, and why. */
export const leftOut = (f: Facts): readonly string[] => {
  const counted = new Set(telling(f).map((b) => b.id)), loose = looseReceipts(f).map((p) => p.value.amount);
  return [
    ...billsOf(f).filter((b) => !counted.has(b.id)).map((b) => `the bill ${b.id}, ${b.value.status === "disputed" ? "which is in dispute" : "which names no due day"}`),
    ...[...new Set(loose.map((m) => m.currency))].map((c) => `receipts of ${inWords(sumIn(c, loose), c)} that name no bill, so a customer may look later than they are`),
  ];
};
