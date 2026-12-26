// 3.3.3.9 "Communicate and implement price changes": who has to be told of a new price, and in what words. Code works out
// both from the two price lists and the orders. Only a person can say that a notice was sent, so nothing is kept until one
// does. Everything here is pure, and the program (../program.ts) names it.
import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { nowIso } from "../../../../../platform/clock.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { valuesOf } from "../../what-a-worker-may-say.ts";

type Line = PriceList["lines"][number];
type Change = { readonly line: Line; readonly was: Line };
const money = (l: Line): string => `${l.price.value} ${l.price.currency}`;
const sentence = (words: string): string => (/[.!?]$/.test(words.trim()) ? words.trim() : `${words.trim()}.`);

/** The lines of a list whose price differs from the one on the list it replaces: the same line there, else the one for the same product sold the same way. A price a shop is only advised to charge is not one a customer pays us. */
const changesOn = (next: PriceList, old: PriceList): readonly Change[] => next.lines.flatMap((line) => {
  const was = old.lines.find((l) => l.id === line.id) ?? old.lines.find((l) => line.product !== undefined && l.product === line.product && l.unit === line.unit && l.channel === line.channel);
  return was && line.price_kind !== "suggested-retail" && money(was) !== money(line) ? [{ line, was }] : [];
});
/** What a customer is told: from which day, the new price, the old one and the reason the list gives, for each thing they bought. */
const wordsOf = (list: PriceList, changes: readonly Change[], today: string): string => changes.map(({ line, was }) => [
  `${list.valid_from ? `From ${list.valid_from} ${line.name}` : line.name} costs ${money(line)}${line.unit ? ` ${line.unit}` : ""}.`,
  list.valid_from && list.valid_from > today ? `It costs ${money(was)} now.` : `It cost ${money(was)} before.`,
  ...(line.change_reason ? [sentence(line.change_reason)] : []),
].join(" ")).join(" ");

const noticeId = (list: string, customer: string): string => `price-notice-${list}-${customer}`;
type Notice = { readonly id: string; readonly customer: string; readonly about: string };
/**
 * The notices one list calls for: one for each customer who had bought something whose price it changes. A list nobody
 * approved, or one that replaces no list that is there, calls for none. An order that was never placed, was made void or
 * names nobody is left out, and so is a customer who first bought once the new price was in force or the others were told.
 */
const noticesOf = (f: Facts, list: PriceList): readonly Notice[] => {
  const old = valuesOf(f, PriceList).find((l) => l.id === list.supersedes);
  if (list.status !== "approved" || !old) return [];
  const changes = changesOn(list, old), told = valuesOf(f, Interaction).filter((i) => i.id.startsWith(noticeId(list.id, ""))).map((i) => i.happened_at.slice(0, 10)).toSorted()[0];
  const bought = valuesOf(f, SalesOrder).filter((o) => o.status !== "draft" && o.status !== "void" && (!list.valid_from || o.issue_date < list.valid_from) && (!told || o.issue_date <= told));
  return [...new Set(bought.flatMap((o) => o.customer ?? []))].toSorted().flatMap((customer) => {
    const products = new Set(bought.filter((o) => o.customer === customer).flatMap((o) => o.lines.flatMap((l) => l.product ?? [])));
    const theirs = changes.filter(({ line }) => line.product !== undefined && products.has(line.product));
    return theirs.length ? [{ id: noticeId(list.id, customer), customer, about: wordsOf(list, theirs, f.today) }] : [];
  });
};
const kept = (f: Facts, n: Notice): boolean => valuesOf(f, Interaction).some((i) => i.id === n.id);
/** The notices of one list nobody has said were sent. What a customer was told is never altered, so one that is kept is left alone. */
const unsent = (f: Facts, list: PriceList): readonly Notice[] => noticesOf(f, list).filter((n) => !kept(f, n));

/** Whether any new price calls for a notice, sent or not. */
export const someoneToTell = (f: Facts): boolean => valuesOf(f, PriceList).some((l) => noticesOf(f, l).length > 0);
/** Whether a list still has a customer nobody was told to have written to. */
export const waitsForAWord = (r: Rec, f: Facts): boolean => unsent(f, r.value as PriceList).length > 0;
/** What the person reads about one list: each customer and the words of their notice. */
export const noticesToSend = (r: Rec, f: Facts): string => unsent(f, r.value as PriceList).map((n) => `to ${n.customer}: ${n.about}`).join("\n");
/** What a yes keeps: one exchange for each customer, sent by the person who says so at the moment they say it. */
export const exchanges = (r: Rec, f: Facts, by: string): readonly Rec[] => unsent(f, r.value as PriceList).map((n) => ({
  id: n.id, value: { id: n.id, kind: "message", direction: "outbound", customer: n.customer, about: n.about, happened_at: nowIso().replace(/\.\d+Z$/, "Z"), by } satisfies Interaction,
}));
/** Each notice nobody has said was sent. */
export const unsaid = (f: Facts): readonly string[] => valuesOf(f, PriceList).flatMap((l) => unsent(f, l).map((n) => `nobody has said that ${n.customer} was told of the prices on ${l.id}`));
