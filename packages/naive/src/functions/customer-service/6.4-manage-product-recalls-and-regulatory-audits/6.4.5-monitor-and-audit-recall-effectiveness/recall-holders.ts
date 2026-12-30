// Who has units of a product under recall, worked out from the orders, and who of them nobody has checked yet (APQC
// 6.4.5). Pure: how a holder was told, what they answered, what was done and how it was checked is a person's to say, so
// nothing here gives any of it.

import type { Check, Facts, Rec } from "../../../../engine/program/program.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { RecallHolder } from "../../../../records/types/recall-holder.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { held, record } from "../../activity-tasks.ts";

const inProgress = (f: Facts) => held(f, Recall).filter((r) => r.status === "in-progress");
/** The orders that hold a product and were not voided, each with how many units it holds. */
const ordersOf = (f: Facts, product: string) => held(f, SalesOrder).filter((o) => o.status !== "void").flatMap((o) => {
  const units = o.lines.reduce((n, l) => (l.product === product ? n + l.quantity : n), 0);
  return units > 0 ? [{ id: o.id, customer: o.customer, units }] : [];
});
const idFor = (recall: string, customer: string): string => `${recall}-held-by-${customer}`;

/** Every customer who bought a product under recall, once for each recall, with the units of all their orders. */
const buyersOf = (f: Facts) => inProgress(f).flatMap((recall) => {
  const units = new Map<string, number>();
  for (const o of ordersOf(f, recall.product)) if (o.customer) units.set(o.customer, (units.get(o.customer) ?? 0) + o.units);
  // The record takes whole units only, so a part of one, such as half a kilo, counts as one and nothing is left out.
  return [...units].map(([customer, n]) => ({ recall: recall.id, customer, count: Math.ceil(n) }));
});
/** The holders of a recall that is in progress, of those nobody has finished with. */
const openHolders = (f: Facts) => {
  const running = new Set(inProgress(f).map((r) => r.id));
  return held(f, RecallHolder).filter((h) => running.has(h.recall) && (h.status === undefined || h.status === "open" || h.status === "in-progress"));
};

/** A record for each buyer who has none under that recall, one a person wrote included. */
export const newHolders = (f: Facts): readonly Rec[] => {
  const there = new Set(held(f, RecallHolder).map((h) => JSON.stringify([h.recall, h.holder.customer])));
  return buyersOf(f).filter((b) => !there.has(JSON.stringify([b.recall, b.customer])))
    .map(({ recall, customer, count }) => record({ id: idFor(recall, customer), status: "open", recall, holder: { kind: "buyer", customer }, units: { count } }));
};
/** The units a holder has now: what the orders come to for a record written here, and for one a person wrote the number they gave. */
const unitsOf = (h: RecallHolder & { readonly id: string }, f: Facts): number =>
  (h.holder.customer === undefined || h.id !== idFor(h.recall, h.holder.customer) ? h.units.count : buyersOf(f).find((b) => idFor(b.recall, b.customer) === h.id)?.count ?? 0);
/** The holders whose orders come to another number than their record says. */
export const recounted = (f: Facts): readonly Rec[] =>
  openHolders(f).flatMap((h) => { const count = unitsOf(h, f); return count === h.units.count ? [] : [record({ ...h, units: { ...h.units, count } })]; });
/** The holders with units whom nobody has checked. */
const unchecked = (f: Facts) => openHolders(f).filter((h) => unitsOf(h, f) > 0 && !h.checked?.length);
export const isUnchecked = (r: Rec, f: Facts): boolean => unchecked(f).some((h) => h.id === r.id);

/** Who the holder is, what they have and why it matters, as a person reads it before they answer. */
export const holderShown = (r: Rec, f: Facts): string => {
  const h = held(f, RecallHolder).find((x) => x.id === r.id), recall = held(f, Recall).find((x) => x.id === h?.recall);
  if (!h || !recall) return r.id;
  const who = h.holder.customer ? `Customer ${h.holder.customer}` : h.holder.organization ?? `A holder, kind ${h.holder.kind},`;
  const count = unitsOf(h, f);
  return `${who} has ${count} ${count === 1 ? "unit" : "units"} of ${recall.product} by our records. It is under recall ${recall.id}: ${recall.hazard}. The remedy is ${recall.remedy}.`;
};

/** Every buyer has a record. An order that names no customer is said, because nobody can be asked about its units. */
export const everyBuyerWritten: Check = {
  says: "every customer who bought a product under recall has a record",
  reads: [Recall, SalesOrder, RecallHolder].map(placeOf),
  check: (f) => {
    const recalls = inProgress(f), left = newHolders(f).map((r) => r.id);
    if (left.length) return { ok: false, why: `${left.join(", ")} is not written` };
    const nameless = [...new Set(recalls.flatMap((r) => ordersOf(f, r.product)).filter((o) => !o.customer).map((o) => o.id))];
    return { ok: true, why: recalls.length ? `every customer who bought what ${recalls.map((r) => r.id).join(", ")} recalls has a record` : "no recall is in progress", ...(nameless.length ? { lowers: `${nameless.join(", ")} names no customer, so nobody is asked about those units` } : {}) };
  },
};
/** The holder is counted as the orders have it, and was checked while its recall is in progress. */
export const holderChecked: Check = {
  says: "the holder was checked, or its recall is over, or it has no units",
  reads: [Recall, SalesOrder, RecallHolder].map(placeOf),
  check: (f) => {
    const miscounted = recounted(f).map((r) => r.id), left = unchecked(f).map((h) => h.id);
    if (miscounted.length) return { ok: false, why: `${miscounted.join(", ")} says another number of units than the orders do` };
    return left.length ? { ok: false, why: `nobody has checked ${left.join(", ")}` } : { ok: true, why: "nobody is left to check on" };
  },
};
