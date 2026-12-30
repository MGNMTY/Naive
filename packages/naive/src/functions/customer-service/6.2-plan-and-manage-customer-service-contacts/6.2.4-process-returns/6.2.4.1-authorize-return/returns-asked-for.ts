// Which returns customers asked for, worked out from the support cases and the orders, and what a person reads before
// they approve one (APQC 6.2.4.1). Pure: what the customer gets, how much and until when is a person's to say.

import type { Check, Facts, Guard, Rec } from "../../../../../engine/program/program.ts";
import { placeOf } from "../../../../../engine/program/acts.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../../records/types/returned-item.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { held, record } from "../../../activity-tasks.ts";
import { isOpenCase } from "../../../support-records.ts";
import { countOf, newUnits, type Return } from "../returned-units.ts";

type Case = SupportCase & { readonly id: string };
type Order = SalesOrder & { readonly id: string };
const idFor = (c: Case): string => `return-${c.id}`;

const orderOf = (f: Facts, id: string | undefined): Order | undefined => held(f, SalesOrder).find((o) => o.id === id);
/** How many units of each product an order holds. A line that names no product, such as a delivery, is not one. */
const boughtOn = (o: Order): ReadonlyMap<string, number> => countOf(o.lines.flatMap((l) => (l.product ? [{ item: l.product, quantity: l.quantity }] : [])));

/** What the case and its order say of a return, or in words what is missing. */
const saidBy = (f: Facts, c: Case) => {
  const order = orderOf(f, c.order), customer = c.customer ?? order?.customer;
  if (!c.order) return `case ${c.id} names no order`;
  if (!order) return `order ${c.order}, which case ${c.id} names, is not there`;
  if (order.status === "void") return `order ${order.id}, which case ${c.id} names, is void`;
  if (!customer) return `neither case ${c.id} nor its order names a customer`;
  const lines = [...boughtOn(order)].filter(([item]) => !c.product || item === c.product).map(([item, quantity]) => ({ item, quantity }));
  if (!lines.length) return `order ${order.id} holds no ${c.product ?? "product"}, so case ${c.id} names nothing that can come back`;
  return { customer, order: order.id, reason: c.summary, lines, recall: c.recall };
};
/** The open cases that ask for a return and have none yet, whatever became of one they had. */
const asking = (f: Facts): readonly Case[] => {
  const returns = held(f, ReturnAuthorisation), had = new Set(returns.flatMap((r) => r.case ?? [])), taken = new Set(returns.map((r) => r.id));
  return held(f, SupportCase).filter((c) => c.reason === "return" && isOpenCase(c) && !had.has(c.id) && !taken.has(idFor(c)));
};
const missing = (f: Facts): readonly string[] => asking(f).map((c) => saidBy(f, c)).filter((x) => typeof x === "string");

/** A draft for each case that asks for a return and says enough. */
export const newReturns = (f: Facts): readonly Rec[] =>
  asking(f).flatMap((c) => { const said = saidBy(f, c); return typeof said === "string" ? [] : [record({ id: idFor(c), status: "draft", case: c.id, ...said })]; });

export const unanswered = (r: Return): boolean => r.status === undefined || r.status === "draft" || r.status === "submitted";
/** A draft written here, with what its case and its order say now, or null when it says so already. One a person wrote or put forward is theirs. */
const putRight = (f: Facts, r: Return): Rec | null => {
  const c = held(f, SupportCase).find((x) => x.id === r.case), said = c && r.status === "draft" && r.id === idFor(c) ? saidBy(f, c) : null;
  if (said === null || typeof said === "string") return null;
  const { customer, order, reason, lines, recall } = r;
  return JSON.stringify(said) === JSON.stringify({ customer, order, reason, lines, recall }) ? null : record({ ...r, ...said });
};
/** The drafts that say something else than their case and their order do now. */
export const corrected = (f: Facts): readonly Rec[] => held(f, ReturnAuthorisation).flatMap((r) => putRight(f, r) ?? []);
/** A question that stands gives way to a return with no draft yet and to one that has to be put right, and is put again with them in it. */
export const waitsForAnswer = (rec: Rec, f: Facts): boolean => {
  const r = { ...rec.value, id: rec.id } as Return;
  return unanswered(r) && !newReturns(f).length && putRight(f, r) === null;
};

const unitsIn = (n: number): string => `${n} ${n === 1 ? "unit" : "units"}`;
const listed = (lines: Return["lines"]): string => [...countOf(lines)].map(([item, n]) => `${unitsIn(n)} of ${item}`).join(" and ");
const returnOf = (r: Rec, f: Facts): Return | undefined => held(f, ReturnAuthorisation).find((x) => x.id === r.id);

/** Who wants to send back what and why, and what a person weighs before they agree. */
export const returnShown = (rec: Rec, f: Facts): string => {
  const r = returnOf(rec, f);
  if (!r) return rec.id;
  const order = orderOf(f, r.order), rule = held(f, SupportPolicy)[0]?.refunds.rule, products = new Set(r.lines.map((l) => l.item));
  const paid = (order?.lines ?? []).flatMap((l) => (l.product && products.has(l.product) && l.unit_price ? [`${l.unit_price.value} ${l.unit_price.currency} for each ${l.product}`] : []));
  const before = held(f, ReturnAuthorisation).filter((x) => r.order && x.order === r.order && (x.status === "approved" || x.status === "fulfilled"))
    .map((x) => `Return ${x.id} for ${listed(x.lines)} of the same order was approved already.`);
  return [
    `Customer ${r.customer} asks to send back ${listed(r.lines)}${r.order ? ` from order ${r.order}` : ""}. The reason they gave: ${r.reason}.`,
    ...(order ? [`The order is from ${order.issue_date}${order.customer && order.customer !== r.customer ? `, and it names another customer, ${order.customer}` : ""}.`] : []),
    ...(paid.length ? [`They paid ${paid.join(" and ")}.`] : []), ...(r.recall ? [`It comes back under recall ${r.recall}.`] : []), ...before, ...(rule ? [`Your refund rule: ${rule}`] : []),
  ].join(" ");
};

/** Why a yes cannot stand: its last day has passed, or more is to come back than was bought. */
export const returnRefused = (rec: Rec, f: Facts): string | null => {
  const until = rec.value["valid_until"], given = rec.value["lines"], order = orderOf(f, returnOf(rec, f)?.order);
  if (typeof until === "string" && until < f.today) return `valid_until is ${until}, and that day has passed`;
  if (!order || !Array.isArray(given)) return null;
  const bought = boughtOn(order), over = [...countOf(given as Return["lines"])].filter(([item, n]) => n > (bought.get(item) ?? 0));
  return over.length ? `lines says ${over.map(([item, n]) => `${unitsIn(n)} of ${item}, and order ${order.id} holds ${bought.get(item) ?? 0}`).join("; ")}` : null;
};

/** A case that says too little is waited for only while there is nothing else to do, so it holds up no other. A person is asked for a customer. For an order that is not there it rests and says which, because no change to the case brings it. */
export const caseSaysEnough: Guard = {
  says: "each case that asks for a return names a customer, and an order that holds what comes back",
  reads: [SupportCase, SalesOrder].map(placeOf),
  lacks: (f) => `the rest of a return: ${missing(f).join("; ")}`,
  rests: (f) => !asking(f).some((c) => c.customer === undefined && orderOf(f, c.order)?.customer === undefined && orderOf(f, c.order)),
  holds: (f) => !missing(f).length || newReturns(f).length > 0 || held(f, ReturnAuthorisation).some(unanswered) || newUnits(f).length > 0,
};
/**
 * Code did its part. A return that a person did not approve is named and does not fail the activity, or one that is turned
 * down would hold up the units of every other. The next run asks about it again.
 */
export const returnsAskedAbout: Check = {
  says: "each return a customer asked for was put to a person, and each unit of an approved one has a record",
  reads: [ReturnAuthorisation, SupportCase, SalesOrder, ReturnedItem].map(placeOf),
  check: (f) => {
    const due = [...newReturns(f), ...newUnits(f)].map((r) => r.id), stale = corrected(f).map((r) => r.id);
    if (due.length) return { ok: false, why: `${due.join(", ")} is not written` };
    if (stale.length) return { ok: false, why: `${stale.join(", ")} does not say what its case and its order say now` };
    const left = [...held(f, ReturnAuthorisation).filter(unanswered).map((r) => `${r.id} is not approved`), ...missing(f)];
    return { ok: true, why: "each return a customer asked for was put to a person", ...(left.length ? { lowers: left.join("; ") } : {}) };
  },
};
