// What 3.3.3.10 "Achieve regulatory approval for pricing" is to write. It is specified and not built: the element names a
// request and no activity raises it, so a price the law controls could go on sale with nobody asked.
import { create } from "../../../../../engine/program/acts.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E3_3_3_10 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const tablet = (value: number) => ({ id: "test-tablet", name: "Test tablet", product: "test-tablet", price: { value, currency: "USD" }, unit: "a pack of 20", method: "set-by-authority" as const });
const soap = { id: "test-soap", name: "Test soap", product: "test-soap", price: { value: 5, currency: "USD" }, unit: "a bar", method: "value" as const };
const list: PriceList = { id: "test-prices", name: "Test prices", status: "in-review", currency: "USD", territory: ["US"], lines: [tablet(12), soap] };
const product: Product = { id: "test-tablet", name: "Test tablet", description: "A test tablet sold on prescription", status: "live" };
const bare = "Apply to the authority that sets this price in US for approval of 12 USD for a pack of 20 of Test tablet.";
const ask: Request = {
  id: "wants-filing-test-prices-test-tablet", wants: "filing", from: "3.3.3.10", status: "requested", raised: "2026-03-02", basis: ["price-list/test-prices", "product/test-tablet"],
  about: "Apply to the authority that sets this price in US for approval of 12 USD for a pack of 20 of Test tablet, a test tablet sold on prescription.",
};
const dearer = "Apply to the authority that sets this price in US for approval of 14 USD for a pack of 20 of Test tablet, a test tablet sold on prescription.";

export const specification: Specification = {
  activity: E3_3_3_10,
  says: "When a price on the list is one an authority sets, Risk and compliance is asked to apply for its approval, and that is kept as one request for each such price; a business with no such price is asked for nothing, and the application and the authority's answer are for Risk and compliance to keep.",
  inputs: [
    input(PriceList, ["id", "status", "lines", "territory"], {
      missing: { answer: "stop", says: "With no price there is nothing to approve. Most businesses never have a price the law controls, so nobody is asked for a list on this account." },
      notGoodEnough: { answer: "stop", when: "no line says that an authority sets its price", says: "The business sets every price on the list itself, so no approval is needed and nothing is asked." },
      changed: { answer: "start-again", says: "While nobody has answered the request it is brought up to date with the new price. Once it is answered it stays, and a request for the new price is raised beside it." },
      takenBack: { answer: "stop", says: "A list that is retired or replaced puts no price on sale, so no approval is asked for." },
    }),
    input(Product, ["id", "name", "description", "status"], {
      missing: { answer: "go-on", says: "The line on the list names the item and its price, which is enough to ask. The request leaves out what the product is." },
      notGoodEnough: { answer: "go-on", when: "the description does not say what the product is", says: "The request goes out with the name alone, and Risk and compliance asks for more if the authority wants it." },
      changed: { answer: "start-again", says: "A product that has become something else can fall under another rule, so an unanswered request is written again." },
      takenBack: { answer: "stop", says: "A retired product is not sold, so its price needs no approval." },
    }),
  ],
  writes: [writes(create(Request, "id", { ids: ["wants-filing-"] }), Request, {
    id: { by: "code", from: ["price-list.id", "price-list.lines[].id"], says: "It starts with wants-filing, then the list and the line, so there is one for each controlled price on each list." },
    wants: { by: "code", from: [], says: "Always a filing, the record Risk and compliance keeps of what is sent to an authority." },
    from: { by: "code", from: [], says: "This activity's own number." },
    status: { by: "code", from: [], says: "It starts as requested. Only a person answers it." },
    raised: { by: "code", from: [], says: "The day it is raised." },
    basis: { by: "code", from: ["price-list.id", "price-list.lines[].method", "price-list.lines[].product", "product.id", "product.status"], says: "The list, and the product when it has a record, for each line whose price is set by an authority and whose product is not retired." },
    about: { by: "worker", from: ["price-list.lines[].name", "price-list.lines[].price", "price-list.lines[].unit", "price-list.territory", "product.name", "product.description"], says: "What is sold, the price asked for, what it is per and where, which is everywhere the business sells when the list names no place. Code refuses a price or a place the list does not hold." },
  }, { fields: ["basis", "about"], until: "a person has answered the request", after: { beside: "The new request carries the same id with the day it is raised at the end, so the answered one stays as it was." } })],
  closes: ["The price asked for"],
  example: {
    business: [rec(PriceList, list), rec(Product, product)],
    leaves: [rec(Request, ask)],
    missing: [
      { input: PriceList, set: null },
      { input: Product, set: null, leaves: [rec(Request, { ...ask, basis: ["price-list/test-prices"], about: bare })] },
    ],
    notGoodEnough: [
      { input: PriceList, set: { lines: [soap] } },
      { input: Product, set: { description: "To be written" }, leaves: [rec(Request, { ...ask, about: bare })] },
    ],
    changed: [
      { input: PriceList, set: { lines: [tablet(14), soap] }, leaves: [rec(Request, { ...ask, about: dearer })] },
      { input: Product, set: { description: "A test tablet sold without a prescription" }, leaves: [rec(Request, { ...ask, about: "Apply to the authority that sets this price in US for approval of 12 USD for a pack of 20 of Test tablet, a test tablet sold without a prescription." })] },
    ],
    takenBack: [{ input: PriceList, set: { status: "retired" } }, { input: Product, set: { status: "retired" } }],
    answered: [{ record: Request, set: { status: "approved" }, then: { input: PriceList, set: { lines: [tablet(14), soap] }, now: "2026-04-06T09:00:00Z", leaves: [rec(Request, { ...ask, id: `${ask.id}-2026-04-06`, raised: "2026-04-06", about: dearer })] } }],
  },
};
