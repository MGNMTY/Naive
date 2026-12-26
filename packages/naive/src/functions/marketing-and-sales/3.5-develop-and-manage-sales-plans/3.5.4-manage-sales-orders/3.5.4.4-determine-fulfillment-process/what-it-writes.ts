// What 3.5.4.4 "Determine fulfillment process" is to write. It is specified and not built: the element names an owed request
// to fulfil the order, and nothing raises it, so an accepted order reaches nobody who can fill it.
import { create, modify } from "../../../../../engine/program/acts.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { Availability } from "../../../../shared/owed.ts";
import { E3_5_4_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const order: SalesOrder = { id: "test-order-1", status: "issued", customer: "test-bakery", issue_date: "2026-05-01", delivery: { promised_by: "2026-05-18", place: "Test Bakery" }, lines: [
  { id: "test-line-1", description: "Test workshop", product: "test-workshop", quantity: 1 },
  { id: "test-line-2", description: "Test workbook", product: "test-workbook", quantity: 10 },
] };
const workshop: Product = { id: "test-workshop", name: "Test workshop", description: "A test workshop for one shop", offering: "service" };
const workbook: Product = { id: "test-workbook", name: "Test workbook", description: "The printed test workbook", offering: "product" };
const offer: ServiceOffer = { id: "test-workshop-offer", name: "Test workshop", outcome: "The team can run the test by itself", includes: ["One day on site"], price_model: "fixed", duration_days: 10, product: "test-workshop", status: "offered" };
const stock: InventoryItem = { id: "test-workbooks", status: "active", name: "Test workbooks", product: "test-workbook", kind: "finished-good", unit: "each", on_hand: 40, committed: 10 };
const way: Process = { id: "test-fill-an-order", name: "Fill a test order", purpose: "Get an accepted order to its customer", owner: "test-ana", trigger: "A sales order is accepted", status: "active" };

const filled: SalesOrder = { ...order, fulfilment: { route: "mixed", process: "test-fill-an-order" } };
/** Who fills an order is asked for the work or the goods by the record they keep of it. */
const WANTS = { work: "service-engagement", goods: "shipment" } as const;
const ask = (kind: "work" | "goods", about: string, basis: string): Request => ({ id: `wants-${WANTS[kind]}-test-order-1`, wants: WANTS[kind], about, from: "3.5.4.4", basis: ["sales-order/test-order-1", basis], raised: "2026-05-02", status: "requested" });
const work = (day: string): Request => ask("work", `Order test-order-1: carry out 1 Test workshop at Test Bakery by ${day}`, "service-offer/test-workshop-offer");
const goods = (day: string): Request => ask("goods", `Order test-order-1: send 10 Test workbook to Test Bakery by ${day}, from stock`, "inventory-item/test-workbooks");
/** The same two requests when a partner fills the order. */
const byPartner: readonly Request[] = [
  { ...work("2026-05-18"), about: "Order test-order-1: have a partner carry out 1 Test workshop at Test Bakery by 2026-05-18", basis: ["sales-order/test-order-1"] },
  { ...goods("2026-05-18"), about: "Order test-order-1: have a partner send 10 Test workbook to Test Bakery by 2026-05-18", basis: ["sales-order/test-order-1"] },
];
/** A request for a changed order, beside one a person has answered already. */
const beside = (r: Request): Request => ({ ...r, id: `${r.id}-2026-05-04`, raised: "2026-05-04" });
const made: Request = { ...goods("2026-05-18"), about: "Order test-order-1: make or buy and send 10 Test workbook to Test Bakery by 2026-05-18", basis: ["sales-order/test-order-1"] };
const all = [rec(SalesOrder, filled), rec(Request, work("2026-05-18")), rec(Request, goods("2026-05-18"))];
const noStock = [rec(SalesOrder, filled), rec(Request, work("2026-05-18")), rec(Request, made)];
const noProcess = [rec(SalesOrder, { ...order, fulfilment: { route: "mixed" } }), rec(Request, work("2026-05-18")), rec(Request, goods("2026-05-18"))];
const moved = { promised_by: "2026-05-25", place: "Test Bakery" };

export const specification: Specification = {
  activity: E3_5_4_4,
  says: "Once a person has accepted an order, the way it is filled is put on the order, and a request goes to whoever fills it: one for the work and one for the goods, each saying what is needed, where and by when.",
  inputs: [
    input(SalesOrder, ["status", "lines", "delivery", "fulfilment"], {
      missing: { answer: "stop", says: "With no order there is nothing to fill. An accepted order starts it." },
      notGoodEnough: { answer: "wait", days: 7, when: "nobody has accepted the order yet", says: "Only a person accepts an order, and nothing is asked of others before that. After 7 days that person is asked." },
      changed: { answer: "start-again", says: "Another day, place or number, or a partner that is to fill the order, brings a request nobody has answered up to date. A request a person has answered stays, and a new one for the change waits beside it." },
      takenBack: { answer: "stop", says: "A void order is not filled. A request that was sent already is for a person to withdraw." },
    }),
    input(Product, ["offering"], {
      missing: { answer: "go-on", says: "The offer or the stock that names the product already shows whether it is work or goods." },
      notGoodEnough: { answer: "go-on", when: "it does not say whether it is goods or a service", says: "The offer or the stock that names the product shows it." },
      changed: { answer: "go-on", says: "The order was accepted for what the product was then, so its requests stay." },
      takenBack: { answer: "go-on", says: "An order that was accepted is still filled, also when the product is no longer sold." },
    }),
    input(ServiceOffer, ["product", "name", "status"], {
      missing: { answer: "go-on", says: "The product already says the line is work, so the request goes out and leaves the offer unnamed." },
      notGoodEnough: { answer: "go-on", when: "the offer is still a draft", says: "The order was accepted, so whoever delivers the service settles the details." },
      changed: { answer: "go-on", says: "The order was accepted on the offer as it was then, so its request stays." },
      takenBack: { answer: "go-on", says: "An order that was accepted is still filled, also when the offer is retired." },
    }),
    input(InventoryItem, ["product", "status", "on_hand", "committed"], {
      missing: { answer: "go-on", says: "Goods that are not kept in stock are made or bought for the order, and the request says so." },
      notGoodEnough: { answer: "go-on", when: "less is free than the order needs", says: "The goods are then made or bought for the order, and the request says so." },
      changed: { answer: "start-again", says: "Stock that runs out changes how a request nobody has answered is worded. One a person has answered stays, because the order itself is the same." },
      takenBack: { answer: "go-on", says: "Goods no longer kept in stock are made or bought for the order." },
    }),
    input(Process, ["id", "trigger", "status"], {
      missing: { answer: "go-on", says: "An order can be filled before anybody has written down how, so the order names the way and no process." },
      notGoodEnough: { answer: "go-on", when: "the process is still a draft", says: "The order names no process until one is in use." },
      changed: { answer: "go-on", says: "The order points at the process, so it follows the newest steps by itself." },
      takenBack: { answer: "go-on", says: "A retired process is not named, and the order is still filled." },
    }),
  ],
  notYet: [{ input: Availability, meanwhile: "The promised day on the order says by when, and the stock says whether goods are there." }],
  writes: [
    writes(modify(SalesOrder, ["fulfilment"]), SalesOrder, {
      fulfilment: { by: "code", from: ["sales-order.lines[].product", "sales-order.lines[].quantity", "sales-order.fulfilment.route", "product.offering", "service-offer.product", "inventory-item.on_hand", "inventory-item.committed", "inventory-item.status", "process.id", "process.trigger", "process.status"], says: "The way the order is filled: from stock, made to order, by a service, by a partner, or mixed when its lines go different ways, and the process in use that starts from a sales order when there is one. No record says that a partner fills an order, so code never works that out: whoever accepts the order puts partner there, and code leaves it." },
    }),
    writes(create(Request, "id", { ids: ["wants-service-engagement-", "wants-shipment-"] }), Request, {
      id: { by: "code", from: [], says: "It starts with wants-service-engagement for work or wants-shipment for goods, then the order, so each is asked for once for each order. One beside a request that was answered has the day it was raised at the end." },
      wants: { by: "code", from: ["product.offering", "service-offer.product"], says: "A service engagement for work and a shipment for goods, so it reaches whoever owns that record." },
      about: { by: "code", from: ["sales-order.lines[].description", "sales-order.lines[].quantity", "sales-order.delivery.promised_by", "sales-order.delivery.place", "sales-order.fulfilment.route", "inventory-item.on_hand", "inventory-item.committed"], says: "What is needed, how many, where and by which day, and whether goods come from stock, are made or bought for the order, or come from a partner." },
      from: { by: "code", from: [], says: "This activity, 3.5.4.4." },
      basis: { by: "code", from: [], says: "The order, and the offer or the stock it is filled from. The order alone when a partner fills it." },
      raised: { by: "code", from: [], says: "The day it was asked." },
      status: { by: "code", from: [], says: "It starts as requested, and only a person approves or refuses it." },
    }, { fields: ["about", "basis"], until: "a person has approved, rejected or withdrawn it", after: { beside: "It has the same start and the day it was raised at the end, and it is made only when the order itself changed." } }),
  ],
  closes: ["Which way this order is filled: from stock, made to order, by a service or by a partner"],
  example: {
    now: "2026-05-02T09:00:00Z",
    business: [rec(SalesOrder, order), rec(Product, workshop), rec(Product, workbook), rec(ServiceOffer, offer), rec(InventoryItem, stock), rec(Process, way)],
    leaves: all,
    missing: [
      { input: SalesOrder, set: null },
      { input: Product, set: null, leaves: all },
      { input: ServiceOffer, set: null, leaves: [rec(SalesOrder, filled), rec(Request, { ...work("2026-05-18"), basis: ["sales-order/test-order-1"] }), rec(Request, goods("2026-05-18"))] },
      { input: InventoryItem, set: null, leaves: noStock },
      { input: Process, set: null, leaves: noProcess },
    ],
    notGoodEnough: [
      { input: SalesOrder, set: { status: "draft" } },
      { input: Product, set: { offering: undefined }, leaves: all },
      { input: ServiceOffer, set: { status: "draft" }, leaves: all },
      { input: InventoryItem, set: { on_hand: 12 }, leaves: noStock },
      { input: Process, set: { status: "draft" }, leaves: noProcess },
    ],
    changed: [
      { input: SalesOrder, set: { delivery: moved }, leaves: [rec(SalesOrder, { ...filled, delivery: moved }), rec(Request, work("2026-05-25")), rec(Request, goods("2026-05-25"))] },
      { input: SalesOrder, set: { fulfilment: { route: "partner" } }, leaves: [rec(SalesOrder, { ...order, fulfilment: { route: "partner", process: "test-fill-an-order" } }), ...byPartner.map((r) => rec(Request, r))] },
      { input: Product, set: { offering: "content" }, leaves: all },
      { input: ServiceOffer, set: { name: "Test workshop, new name" }, leaves: all },
      { input: InventoryItem, set: { on_hand: 12 }, leaves: noStock },
      { input: Process, set: { trigger: "A person accepts a sales order" }, leaves: all },
    ],
    takenBack: [
      { input: SalesOrder, set: { status: "void" } },
      { input: Product, set: null, leaves: all },
      { input: ServiceOffer, set: { status: "retired" }, leaves: all },
      { input: InventoryItem, set: { status: "retired" }, leaves: noStock },
      { input: Process, set: { status: "retired" }, leaves: noProcess },
    ],
    answered: [{ record: Request, set: { status: "approved" }, then: { input: SalesOrder, set: { delivery: moved }, now: "2026-05-04T09:00:00Z", leaves: [rec(Request, beside(work("2026-05-25"))), rec(Request, beside(goods("2026-05-25")))] } }],
  },
};
