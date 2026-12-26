// What 3.3.3.9 "Communicate and implement price changes" is to write. It is specified and not built: the element names only the
// notice, which is drawn from the price lists, so nobody can see which customers were told of a new price, or when.
import { create } from "../../../../../engine/program/acts.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { E3_3_3_9 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const usd = (value: number) => ({ value, currency: "USD" });
const old: PriceList = { id: "test-prices-1", name: "Test prices", status: "superseded", currency: "USD", valid_from: "2025-04-01", lines: [{ id: "test-soap", name: "Test soap", product: "test-soap", price: usd(5), unit: "a bar" }] };
const next: PriceList = { id: "test-prices-2", name: "Test prices", status: "approved", currency: "USD", valid_from: "2026-04-01", supersedes: "test-prices-1", lines: [{ id: "test-soap", name: "Test soap", product: "test-soap", price: usd(6), unit: "a bar", change_reason: "The test oil costs more" }] };
const order: SalesOrder = { id: "test-order-1", status: "issued", customer: "test-corner-shop", issue_date: "2026-02-10", lines: [{ id: "l1", description: "Test soap", product: "test-soap", quantity: 40 }] };
const stall: SalesOrder = { id: "test-order-2", status: "issued", issue_date: "2026-02-14", lines: [{ id: "l1", description: "Test soap", product: "test-soap", quantity: 1 }] };
const told: Interaction = {
  id: "price-notice-test-prices-2-test-corner-shop", kind: "message", direction: "outbound", customer: "test-corner-shop",
  about: "From 2026-04-01 Test soap costs 6 USD a bar. It costs 5 USD now. The test oil costs more.", happened_at: "2026-03-02T09:00:00Z", by: "test-founder",
};

export const specification: Specification = {
  activity: E3_3_3_9,
  says: "When a new price list replaces an old one, each customer who bought something whose price changes is told, and once a person says it was sent, that is kept as one exchange for each customer, with who sent it and when; the notice itself is drawn from the two lists and stored nowhere.",
  inputs: [
    input(PriceList, ["id", "status", "supersedes", "valid_from", "lines"], {
      missing: { answer: "stop", says: "With no price list no price has changed, so there is nobody to tell." },
      notGoodEnough: { answer: "stop", when: "no person has approved the list, or it replaces no earlier list", says: "A price nobody approved may still move, and a first list changes no price. It starts by itself when a list that replaces another is approved." },
      changed: { answer: "go-on", says: "What a customer was told is what they were told, so an exchange that is kept is never altered. Another new price comes on another list, which has notices of its own." },
      takenBack: { answer: "stop", says: "A retired list puts no new price in force, so nobody is told of one." },
    }),
    input(SalesOrder, ["customer", "status", "lines"], {
      missing: { answer: "stop", says: "When nobody has bought yet, nobody paid the old price, so there is nobody to tell." },
      notGoodEnough: { answer: "stop", when: "no order names its customer", says: "A buyer without a name, such as one at a market stall, cannot be written to and reads the new price where they buy. An order that names nobody is left out and the others go on." },
      changed: { answer: "go-on", says: "A customer who was told has been told, whatever becomes of the order. A customer who first buys later sees the new price when they buy." },
      takenBack: { answer: "stop", says: "A void order is no purchase, so a customer with no other order is not told." },
    }),
  ],
  writes: [writes(create(Interaction, "id", { ids: ["price-notice-"] }), Interaction, {
    id: { by: "code", from: ["price-list.id", "sales-order.customer"], says: "One for each new list and customer, so the same customer is told once of each change." },
    kind: { by: "code", from: [], says: "Always a message, whichever way it was sent." },
    direction: { by: "code", from: [], says: "Always outbound, because the business writes to the customer." },
    customer: { by: "code", from: ["sales-order.customer", "sales-order.lines[].product"], says: "Each customer with an order for something whose price changes. A shop that buys to sell on is a customer too, so the places that sell for us are told the same way." },
    about: { by: "code", from: ["price-list.valid_from", "price-list.supersedes", "price-list.lines[].name", "price-list.lines[].price", "price-list.lines[].unit", "price-list.lines[].change_reason"], says: "What was said: the first day, the new price, the old one from the list it replaces, and the reason written on the list." },
    happened_at: { by: "person", from: [], says: "When it was sent, as the person who sent it says. Nothing is kept until they say so, because a notice that was only drafted has told nobody." },
    by: { by: "person", from: [], says: "Who sent it, which is the person who says so unless they name somebody else." },
  })],
  closes: ["Which customers and sales channels were told, and when"],
  example: {
    business: [rec(PriceList, old), rec(PriceList, next), rec(SalesOrder, order), rec(SalesOrder, stall)],
    leaves: [rec(Interaction, told)],
    missing: [{ input: PriceList, set: null }, { input: SalesOrder, set: null }],
    notGoodEnough: [{ input: PriceList, set: { status: "in-review" } }, { input: PriceList, set: { supersedes: undefined } }, { input: SalesOrder, set: { customer: undefined } }],
    changed: [
      { input: PriceList, set: { status: "superseded" }, leaves: [rec(Interaction, told)] },
      { input: SalesOrder, set: { status: "settled" }, leaves: [rec(Interaction, told)] },
      { input: SalesOrder, set: { status: "settled" }, now: "2026-03-09T09:00:00Z", leaves: [rec(Interaction, told)] },
    ],
    takenBack: [{ input: PriceList, set: { status: "retired" } }, { input: SalesOrder, set: { status: "void" } }],
  },
};
