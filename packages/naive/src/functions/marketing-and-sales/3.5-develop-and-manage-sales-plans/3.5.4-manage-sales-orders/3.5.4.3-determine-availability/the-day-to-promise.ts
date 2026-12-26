// The day a draft order can be promised (3.5.4.3): the day its slowest line can be ready, or the day the customer asked for
// when that is later. Work starts on the day of the order, or when the same kind of work under way ends, and takes as long as
// its offer says. Goods are ready on the day of the order when enough are free. What is not known for certain gives no day.
// Pure.
import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { addDays } from "../../../../../platform/clock.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { all, type Kept } from "../../../what-a-run-reads.ts";

type Order = Kept<SalesOrder>;
/** A day, or what has to be known before there is one. */
type Day = { readonly day: string } | { readonly lacks: string };
const lacks = (what: string): Day => ({ lacks: what });

const forWork = (f: Facts, o: Order, product: string): Day | null => {
  const offers = all(f, ServiceOffer).filter((x) => x.product === product), offer = offers.find((x) => x.status === "offered");
  if (!offer) return offers.length ? lacks(`the service offer for ${product} is not one the business offers now`) : null;
  if (!offer.duration_days) return lacks(`the service offer ${offer.id} does not say how many days the work takes`);
  const before = all(f, ServiceEngagement).filter((w) => w.offer === offer.id && (w.status === "active" || w.status === "paused")), endless = before.find((w) => !w.end);
  if (endless) return lacks(`the service engagement ${endless.id} is under way and has no end day`);
  return { day: addDays([o.issue_date, ...before.flatMap((w) => w.end ?? [])].toSorted().at(-1) ?? o.issue_date, offer.duration_days) };
};
const forGoods = (f: Facts, o: Order, product: string): Day | null => {
  const items = all(f, InventoryItem).filter((x) => x.product === product), kept = items.filter((x) => x.status === "active");
  if (!kept.length) return items.length ? lacks(`the inventory item for ${product} is no longer kept in stock`) : null;
  // Two lines for one product draw on the same stock.
  const wanted = o.lines.filter((l) => l.product === product).reduce((n, l) => n + l.quantity, 0);
  const free = kept.every((x) => x.on_hand !== undefined) ? kept.reduce((n, x) => n + (x.on_hand ?? 0) - (x.committed ?? 0), 0) : null;
  return free === null ? lacks(`nobody has counted the inventory item for ${product}`) : free < wanted ? lacks(`${free} of the ${wanted} ${product} the order needs are free, so whoever keeps that inventory item has to say when more come in`) : { day: o.issue_date };
};

const lineDay = (f: Facts, o: Order, line: Order["lines"][number]): Day => {
  if (!line.product) return lacks(`line ${line.id} does not say which product it is for`);
  const product = all(f, Product).find((p) => p.id === line.product);
  if (product?.status === "retired") return lacks(`the product ${product.id} is retired, so whoever answers for it has to say whether it can still be delivered`);
  // A product that says it is a service is timed as work, one that says it is goods as goods, and otherwise the offer or the stock shows it.
  if (product?.offering === "service") return forWork(f, o, line.product) ?? lacks(`no service offer says how long the work for ${line.product} takes`);
  if (product?.offering === "product") return forGoods(f, o, line.product) ?? lacks(`no inventory item says how many ${line.product} there are`);
  return forWork(f, o, line.product) ?? forGoods(f, o, line.product) ?? lacks(`no service offer and no inventory item names the product ${line.product}`);
};

const orderDay = (f: Facts, o: Order): Day => {
  if (!o.lines.length) return lacks("it has no line");
  const days = o.lines.map((l) => lineDay(f, o, l)), missing = days.flatMap((d) => "lacks" in d ? [d.lacks] : []);
  return missing.length ? lacks([...new Set(missing)].join(", and ")) : { day: [...days.flatMap((d) => "day" in d ? [d.day] : []), o.delivery?.requested_by ?? ""].toSorted().at(-1) ?? "" };
};

/** Every order nobody has accepted yet, with its day or what it lacks. Once a person accepted an order, its day is theirs. */
const drafts = (f: Facts): readonly { readonly order: Order; readonly on: Day }[] => all(f, SalesOrder).filter((o) => o.status === "draft").map((order) => ({ order, on: orderDay(f, order) }));

export const anyReady = (f: Facts): boolean => drafts(f).some((d) => "day" in d.on);
/** What each order that gets no day waits for. */
export const waiting = (f: Facts): readonly string[] => drafts(f).flatMap(({ order, on }) => "lacks" in on ? [`the sales order ${order.id} gets no day: ${on.lacks}`] : []);
export const undated = (f: Facts): readonly string[] => drafts(f).flatMap(({ order, on }) => "day" in on && order.delivery?.promised_by !== on.day ? [`the sales order ${order.id} does not promise ${on.day}`] : []);
/** Each order with its day on it, and the rest of its delivery as it stands. */
export const dated = (f: Facts): readonly Rec[] => drafts(f).flatMap(({ order, on }) => "day" in on && order.delivery?.promised_by !== on.day ? [{ id: order.id, value: { ...order, delivery: { ...order.delivery, promised_by: on.day } } }] : []);
