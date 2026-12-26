// How an accepted order is filled (3.5.4.4): the way it goes, put on the order, and one request for its work and one for its
// goods. A request nobody has answered follows the order and the stock. One a person has answered stays as it is, and a new
// one is raised beside it only when the order itself changed, so stock that runs out later never asks twice. Pure.
import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../../records/record-type.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { E3_5_4_4 } from "../../../handles.ts";
import { isWaiting, nextId, under } from "../../../records-under-one-name.ts";
import { all, type Kept } from "../../../what-a-run-reads.ts";

/** A record as a request's `basis` names it: `sales-order/<id>`. */
const refOf = (type: RecordHandle, id: string): string => `${type.id}/${id}`;

type Order = Kept<SalesOrder>;
type Line = Order["lines"][number];
type Asked = Kept<Request>;
const KINDS = { work: ServiceEngagement.id, goods: Shipment.id } as const;
type Kind = keyof typeof KINDS;

/** The orders a person has accepted and nobody has finished or taken back. */
export const accepted = (f: Facts): readonly Order[] => all(f, SalesOrder).filter((o) => o.status === "issued");

/** How the request for each kind begins: after the record that is wanted. */
export const REQUESTS = [`wants-${KINDS.work}-`, `wants-${KINDS.goods}-`] as const;
const idOf = (o: Order, kind: Kind): string => `wants-${KINDS[kind]}-${o.id}`;
/** Every request for one part of an order, oldest first: the first one, then each raised beside it with its day at the end. */
const askedFor = (f: Facts, o: Order, kind: Kind): readonly Asked[] => under(all(f, Request), idOf(o, kind));
const answered = (r: Asked | undefined): boolean => r !== undefined && !isWaiting(r);

const amount = (l: Line): string => `${l.quantity} ${l.description}`;
const offerFor = (f: Facts, l: Line): Kept<ServiceOffer> | undefined => { const offers = all(f, ServiceOffer).filter((x) => x.product !== undefined && x.product === l.product); return offers.find((x) => x.status === "offered") ?? offers[0]; };
/** The stock a line can be filled from: every item in use that is its product, when enough is free for all the lines that need it. */
const stockFor = (f: Facts, o: Order, l: Line): readonly Kept<InventoryItem>[] => {
  const items = all(f, InventoryItem).filter((x) => x.product !== undefined && x.product === l.product && x.status === "active");
  const wanted = o.lines.filter((x) => x.product === l.product).reduce((n, x) => n + x.quantity, 0);
  return items.length && items.reduce((n, x) => n + (x.on_hand ?? 0) - (x.committed ?? 0), 0) >= wanted ? items : [];
};
/** Whether a line is work or goods: by the offer or the stock that names its product, else by what the product says, else as it was asked for before. */
const kindOf = (f: Facts, o: Order, l: Line): Kind => {
  if (offerFor(f, l)) return "work";
  if (all(f, InventoryItem).some((x) => x.product !== undefined && x.product === l.product)) return "goods";
  const offering = all(f, Product).find((p) => p.id === l.product)?.offering;
  if (offering) return offering === "service" ? "work" : "goods";
  return askedFor(f, o, "work").some((r) => r.about.includes(amount(l))) ? "work" : "goods";
};
const byPartner = (o: Order): boolean => o.fulfilment?.route === "partner";

const FROM_STOCK = " (from stock)", MADE = " (made or bought)";
/** What is asked for one part of an order, in words, and the records it is filled from. */
const wording = (f: Facts, o: Order, kind: Kind, lines: readonly Line[]): Pick<Request, "about" | "basis"> => {
  const to = o.delivery?.place, by = o.delivery?.promised_by, when = by ? ` by ${by}` : "", order = refOf(SalesOrder, o.id), start = `Order ${o.id}: ${byPartner(o) ? "have a partner " : ""}`;
  const list = lines.map(amount).join(" and ");
  if (kind === "work") return { about: `${start}carry out ${list}${to ? ` at ${to}` : ""}${when}`, basis: [order, ...(byPartner(o) ? [] : new Set(lines.flatMap((l) => { const x = offerFor(f, l); return x ? [refOf(ServiceOffer, x.id)] : []; })))] };
  const where = `${to ? ` to ${to}` : ""}${when}`;
  if (byPartner(o)) return { about: `${start}send ${list}${where}`, basis: [order] };
  const stocked = lines.map((l) => ({ l, items: stockFor(f, o, l) })), have = stocked.filter((x) => x.items.length).length;
  const about = have === lines.length ? `${start}send ${list}${where}, from stock` : have === 0 ? `${start}make or buy and send ${list}${where}` : `${start}send ${stocked.map((x) => `${amount(x.l)}${x.items.length ? FROM_STOCK : MADE}`).join(" and ")}${where}`;
  return { about, basis: [order, ...new Set(stocked.flatMap((x) => x.items.map((i) => refOf(InventoryItem, i.id))))] };
};
/** A request's words without where the goods come from, so what is left says whether the order itself changed. */
const ofTheOrder = (about: string): string => about.replaceAll(FROM_STOCK, "").replaceAll(MADE, "").replace(": make or buy and send ", ": send ").replace(/, from stock$/, "");

type Step = { readonly do: "raise" | "reword"; readonly request: Rec };
/** What is to be done about the requests of every accepted order. */
const steps = (f: Facts): readonly Step[] => accepted(f).flatMap((o) => (["work", "goods"] as const).flatMap((kind): readonly Step[] => {
  const lines = o.lines.filter((l) => kindOf(f, o, l) === kind), asked = askedFor(f, o, kind), last = asked.at(-1), next = nextId(asked, idOf(o, kind), f.today);
  if (!lines.length) return [];
  const words = wording(f, o, kind, lines), raise: readonly Step[] = next === null ? [] : [{ do: "raise", request: { id: next, value: { id: next, wants: KINDS[kind], ...words, from: E3_5_4_4, raised: f.today, status: "requested" } } }];
  if (!last) return raise;
  if (last.about === words.about) return [];
  if (!answered(last)) return [{ do: "reword", request: { id: last.id, value: { ...last, ...words } } }];
  return ofTheOrder(last.about) === ofTheOrder(words.about) ? [] : raise;
}));
export const toRaise = (f: Facts): readonly Rec[] => steps(f).flatMap((s) => s.do === "raise" ? [s.request] : []);
export const toReword = (f: Facts): readonly Rec[] => steps(f).flatMap((s) => s.do === "reword" ? [s.request] : []);

/** The one process in use that starts from a sales order. With two of them nobody has said which, so none is named. */
const processFor = (f: Facts): string | undefined => { const found = all(f, Process).filter((p) => p.status === "active" && p.trigger.toLowerCase().includes(SalesOrder.id.replaceAll("-", " "))); return found.length === 1 ? found[0]?.id : undefined; };
/** The way an order goes, or null when it has no line to go any way. A partner is a person's choice, and a way somebody has started on is not worked out again from what stock is left. */
const wayOf = (f: Facts, o: Order): NonNullable<SalesOrder["fulfilment"]> | null => {
  const ways = new Set(o.lines.map((l) => kindOf(f, o, l) === "work" ? "service" as const : stockFor(f, o, l).length ? "from-stock" as const : "make-to-order" as const)), [only] = ways;
  const started = (["work", "goods"] as const).some((kind) => answered(askedFor(f, o, kind).at(-1))), route = byPartner(o) || (started && o.fulfilment?.route) ? o.fulfilment?.route : ways.size > 1 ? "mixed" as const : only;
  const process = processFor(f);
  return route ? { route, ...(process ? { process } : {}) } : null;
};
const isOn = (o: Order, way: NonNullable<SalesOrder["fulfilment"]>): boolean => o.fulfilment?.route === way.route && o.fulfilment?.process === way.process;
/** Each accepted order with the way it goes on it. */
export const routed = (f: Facts): readonly Rec[] => accepted(f).flatMap((o) => { const way = wayOf(f, o); return !way || isOn(o, way) ? [] : [{ id: o.id, value: { ...o, fulfilment: way } }]; });

/** What an accepted order still lacks before whoever fills it knows. */
export const unasked = (f: Facts): readonly string[] => [...routed(f).map((o) => `the order ${o.id} does not say how it is filled`), ...steps(f).map((s) => `${s.request.id} ${s.do === "raise" ? "is not asked for yet" : "does not say what the order says now"}`)];
