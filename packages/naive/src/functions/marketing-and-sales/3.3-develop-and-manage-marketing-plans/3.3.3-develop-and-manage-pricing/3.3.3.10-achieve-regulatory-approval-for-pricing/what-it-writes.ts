// What 3.3.3.10 "Achieve regulatory approval for pricing" is to write. It is specified and not built: the element names a
// request and no activity raises it, so a price the law controls could go on sale with nobody asked.
import { create } from "../../../../../engine/program/acts.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E3_3_3_10 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const list: PriceList = { id: "test-prices", name: "Test prices", status: "in-review", currency: "USD", territory: ["US"], lines: [
  { id: "test-tablet", name: "Test tablet", product: "test-tablet", price: { value: 12, currency: "USD" }, unit: "a pack of 20", method: "set-by-authority" },
  { id: "test-soap", name: "Test soap", product: "test-soap", price: { value: 5, currency: "USD" }, unit: "a bar", method: "value" },
] };
const product: Product = { id: "test-tablet", name: "Test tablet", description: "A test tablet sold on prescription", status: "live" };
const ask: Request = {
  id: "price-approval-test-prices-test-tablet", wants: "filing", from: "3.3.3.10", status: "requested", basis: ["price-list/test-prices", "product/test-tablet"],
  about: "Apply to the authority that sets this price in US for approval of 12 USD for a pack of 20 of Test tablet, a test tablet sold on prescription.",
};
const dearer: PriceList["lines"] = [{ id: "test-tablet", name: "Test tablet", product: "test-tablet", price: { value: 14, currency: "USD" }, unit: "a pack of 20", method: "set-by-authority" }];

export const specification: Specification = {
  activity: E3_3_3_10,
  says: "When a price on the list is one an authority sets, Risk and compliance is asked to apply for its approval, and that is kept as one request for each such price; the application and the authority's answer are theirs to keep.",
  inputs: [
    input(PriceList, ["id", "status", "lines", "territory"], {
      missing: { answer: "wait", days: 14, says: "With no price there is nothing to approve, so it waits for a list and asks for one after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "a line says an authority sets its price and the list names no place it is sold in", says: "The place decides which authority must be asked, so whoever drew up the list is asked for it." },
      changed: { answer: "start-again", says: "While nobody has answered the request it is brought up to date with the new price. Once it is answered it stays, and a new request for the new price waits beside it." },
      takenBack: { answer: "stop", says: "A list that is retired or replaced puts no price on sale, so no approval is asked for." },
    }),
    input(Product, ["id", "name", "description"], {
      missing: { answer: "go-on", says: "The line on the list names the item and its price, which is enough to ask. The request leaves out what the product is." },
      notGoodEnough: { answer: "go-on", when: "the description does not say what the product is used for", says: "The request goes out with the name, and Risk and compliance asks for more if the authority wants it." },
      changed: { answer: "start-again", says: "A product that has become something else can fall under another rule, so an unanswered request is written again." },
      takenBack: { answer: "stop", says: "A retired product is not sold, so its price needs no approval." },
    }),
  ],
  writes: [writes(create(Request, "id", { ids: ["price-approval"] }), Request, {
    wants: { by: "code", from: [], says: "Always a filing, the record Risk and compliance keeps of what is sent to an authority." },
    from: { by: "code", from: [], says: "This activity's own number." },
    status: { by: "code", from: [], says: "It starts as requested. Only a person answers it." },
    basis: { by: "code", from: ["price-list.id", "price-list.lines[].method", "price-list.lines[].product"], says: "The list and the product, for each line whose price is set by an authority." },
    about: { by: "worker", from: ["price-list.lines[].name", "price-list.lines[].price", "price-list.lines[].unit", "price-list.territory", "product.name", "product.description"], says: "What is sold, the price asked for, what it is per and where. Code refuses a price or a place the list does not hold." },
  })],
  closes: ["The price asked for"],
  example: {
    business: [rec(PriceList, list), rec(Product, product)],
    leaves: [rec(Request, ask)],
    missing: [
      { input: PriceList, set: null },
      { input: Product, set: null, leaves: [rec(Request, { ...ask, basis: ["price-list/test-prices"], about: "Apply to the authority that sets this price in US for approval of 12 USD for a pack of 20 of Test tablet." })] },
    ],
    notGoodEnough: [{ input: PriceList, set: { territory: undefined } }],
    changed: [{ input: PriceList, set: { lines: dearer }, leaves: [rec(Request, { ...ask, about: "Apply to the authority that sets this price in US for approval of 14 USD for a pack of 20 of Test tablet, a test tablet sold on prescription." })] }],
    takenBack: [{ input: PriceList, set: { status: "retired" } }, { input: Product, set: { status: "retired" } }],
  },
};
