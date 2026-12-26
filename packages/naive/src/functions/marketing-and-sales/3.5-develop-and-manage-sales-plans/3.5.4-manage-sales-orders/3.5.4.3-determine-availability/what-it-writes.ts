// What 3.5.4.3 "Determine availability" is to write. It is specified and not built: how much is free stays worked out, but
// the day the customer is promised is a word the business gives, and nothing puts it on the order.
import { modify } from "../../../../../engine/program/acts.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { E3_5_4_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const wanted = { requested_by: "2026-05-15", place: "Test Bakery" };
const order: SalesOrder = { id: "test-order-1", status: "draft", customer: "test-bakery", issue_date: "2026-05-01", delivery: wanted, lines: [
  { id: "test-line-1", description: "Test workshop", product: "test-workshop", quantity: 1 },
  { id: "test-line-2", description: "Test workbook", product: "test-workbook", quantity: 10 },
] };
const unclear: SalesOrder = { id: "test-order-2", status: "draft", customer: "test-cafe", issue_date: "2026-05-01", lines: [{ id: "test-line-1", description: "Something like the test workbook", quantity: 1 }] };
const workshop: Product = { id: "test-workshop", name: "Test workshop", description: "A test workshop for one shop", offering: "service", status: "building" };
const workbook: Product = { id: "test-workbook", name: "Test workbook", description: "The printed test workbook", offering: "product", status: "building" };
const offer: ServiceOffer = { id: "test-workshop-offer", name: "Test workshop", outcome: "The team can run the test by itself", includes: ["One day on site"], price_model: "fixed", duration_days: 10, product: "test-workshop", status: "offered" };
const busy: ServiceEngagement = { id: "test-earlier-job", client: "test-cafe", offer: "test-workshop-offer", title: "Test workshop for Test Cafe", status: "active", end: "2026-05-08", deliverables: [{ id: "test-day", description: "The workshop day", acceptance: "The owner says it was held as agreed", status: "planned" }] };
const stock: InventoryItem = { id: "test-workbooks", status: "active", name: "Test workbooks", product: "test-workbook", kind: "finished-good", unit: "each", on_hand: 40, committed: 10 };
/** The order with a day promised on it. The rest of its delivery stays as it was. */
const promised = (day: string, delivery: NonNullable<SalesOrder["delivery"]> = wanted): SalesOrder => ({ ...order, delivery: { ...delivery, promised_by: day } });
const on = (day: string) => [rec(SalesOrder, promised(day))], later = { ...wanted, requested_by: "2026-06-01" };

export const specification: Specification = {
  activity: E3_5_4_3,
  says: "The day the customer can be promised is put on the order, for the person who accepts the order to agree to; how much is free, in stock or in hours, is worked out each time and stored nowhere.",
  inputs: [
    input(SalesOrder, ["status", "issue_date", "lines", "delivery"], {
      missing: { answer: "stop", says: "With no order there is nobody to promise a day to. An order starts it." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "a line does not say which product it is for", says: "What cannot be looked up cannot be promised, so whoever took the order is asked. Only that order waits, and the others get their day." },
      changed: { answer: "start-again", says: "While the order is still a draft, a new line or another wanted day gives a new promised day. A day a person already agreed to stays, and a later one goes to the customer as a change to the order." },
      takenBack: { answer: "stop", says: "A void order is promised nothing." },
    }),
    input(Product, ["offering", "status"], {
      missing: { answer: "go-on", says: "The offer or the stock that names the product already shows whether it is work or goods." },
      notGoodEnough: { answer: "go-on", when: "it does not say whether it is goods or a service", says: "The offer or the stock that names the product shows it." },
      changed: { answer: "start-again", says: "Goods and work are timed differently, so the day of a draft order is worked out again. It stays the same when nothing it rests on has moved. A day a person agreed to stays." },
      takenBack: { answer: "ask-its-maker", days: 2, says: "A retired product may not be deliverable at all, so whoever answers for it is asked before a day is given." },
    }),
    input(ServiceOffer, ["product", "duration_days", "status"], {
      missing: { answer: "ask-its-maker", days: 2, says: "Work with no known length cannot be promised for a day, so whoever runs the service is asked. An order for goods alone never looks here and goes on." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "the offer does not say how many days the work takes", says: "The day is counted from that length, so whoever runs the service is asked for it." },
      changed: { answer: "start-again", says: "A new length moves the day of a draft order. A day a person already agreed to stays." },
      takenBack: { answer: "ask-its-maker", days: 2, says: "A retired offer may not be delivered any more, so whoever runs the service is asked before a day is given." },
    }),
    input(ServiceEngagement, ["offer", "status", "end"], {
      missing: { answer: "go-on", says: "With no other work under way, the work can start on the day of the order." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "work under way has no end day", says: "Nobody can tell when the next job can start, so whoever runs that work is asked." },
      changed: { answer: "start-again", says: "Work that ends sooner or later moves the day of a draft order. A day a person already agreed to stays." },
      takenBack: { answer: "go-on", says: "Cancelled work holds nothing up." },
    }),
    input(InventoryItem, ["product", "status", "on_hand", "committed"], {
      missing: { answer: "ask-its-maker", days: 2, says: "Goods nobody has counted cannot be promised, so whoever keeps the stock is asked. An order for work alone never looks here and goes on." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "less is free than the order needs", says: "The day then hangs on when more comes in, so whoever keeps the stock is asked for that day." },
      changed: { answer: "start-again", says: "Another count can move the day of a draft order. A day a person already agreed to stays." },
      takenBack: { answer: "ask-its-maker", days: 2, says: "Goods no longer kept in stock have to come from somewhere else, so whoever keeps the stock is asked." },
    }),
  ],
  writes: [writes(modify(SalesOrder, ["delivery"]), SalesOrder, {
    delivery: { by: "code", from: ["sales-order.issue_date", "sales-order.lines[].product", "sales-order.lines[].quantity", "sales-order.delivery.requested_by", "product.offering", "product.status", "service-offer.product", "service-offer.duration_days", "service-offer.status", "service-engagement.offer", "service-engagement.status", "service-engagement.end", "inventory-item.product", "inventory-item.status", "inventory-item.on_hand", "inventory-item.committed"], says: "Only the promised day is added, and the rest of the delivery stays. It is the day the slowest line can be ready, or the day the customer asked for when that is later. Work starts when the same kind of work under way ends, or on the day of the order when there is none. Only a draft order gets a day: once a person has accepted it, its day is never touched." },
  })],
  closes: ["The date the customer can be given"],
  example: {
    now: "2026-05-01T09:00:00Z",
    business: [rec(SalesOrder, order), rec(SalesOrder, unclear), rec(Product, workshop), rec(Product, workbook), rec(ServiceOffer, offer), rec(ServiceEngagement, busy), rec(InventoryItem, stock)],
    leaves: on("2026-05-18"),
    missing: [
      { input: SalesOrder, set: null },
      { input: Product, set: null, leaves: on("2026-05-18") },
      { input: ServiceOffer, set: null },
      { input: ServiceEngagement, set: null, leaves: on("2026-05-15") },
      { input: InventoryItem, set: null },
    ],
    notGoodEnough: [
      { input: SalesOrder, set: { lines: unclear.lines } },
      { input: Product, set: { offering: undefined }, leaves: on("2026-05-18") },
      { input: ServiceOffer, set: { duration_days: undefined } },
      { input: ServiceEngagement, set: { end: undefined } },
      { input: InventoryItem, set: { on_hand: 12 } },
    ],
    changed: [
      // A person has accepted the order and agreed another day with the customer, so that day stands.
      { input: SalesOrder, set: { status: "issued", delivery: { ...wanted, promised_by: "2026-05-20" } }, leaves: [rec(SalesOrder, { ...promised("2026-05-20"), status: "issued" })] },
      { input: SalesOrder, set: { delivery: later }, leaves: [rec(SalesOrder, promised("2026-06-01", later))] },
      { input: Product, set: { status: "live" }, leaves: on("2026-05-18") },
      { input: ServiceOffer, set: { duration_days: 15 }, leaves: on("2026-05-23") },
      { input: ServiceEngagement, set: { end: "2026-05-12" }, leaves: on("2026-05-22") },
      { input: InventoryItem, set: { on_hand: 60 }, leaves: on("2026-05-18") },
    ],
    takenBack: [
      { input: SalesOrder, set: { status: "void" } },
      { input: Product, set: { status: "retired" } },
      { input: ServiceOffer, set: { status: "retired" } },
      { input: ServiceEngagement, set: { status: "cancelled" }, leaves: on("2026-05-15") },
      { input: InventoryItem, set: { status: "retired" } },
    ],
  },
};
